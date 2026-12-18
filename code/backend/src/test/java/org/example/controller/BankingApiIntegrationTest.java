package org.example.controller;

import com.jayway.jsonpath.JsonPath;
import org.example.entity.BankAccountEntity;
import org.example.entity.Role;
import org.example.entity.UserEntity;
import org.example.repository.BankAccountRepository;
import org.example.repository.UserRepository;
import org.example.service.BankingService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.math.BigDecimal;
import java.util.List;

import static org.example.controller.SessionRequests.signedIn;
import static org.example.controller.SessionRequests.withCsrf;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Combined HTTP, session authentication, service and JPA checks against an isolated H2 database. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:banking_api;MODE=PostgreSQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=validate",
        "spring.sql.init.mode=always",
        "spring.sql.init.schema-locations=classpath:db/schema.sql",
        "bank.bootstrap.enabled=false"
})
@AutoConfigureMockMvc
class BankingApiIntegrationTest {
    private static final String PASSWORD = "bank-test:password";

    @Autowired private MockMvc mvc;
    @Autowired private UserRepository users;
    @Autowired private BankAccountRepository accounts;
    @Autowired private BankingService banking;
    @Autowired private PasswordEncoder passwords;
    private UserEntity alice;
    private UserEntity bob;
    private UserEntity employee;
    private UserEntity admin;

    @BeforeEach
    void setUp() {
        accounts.deleteAll();
        users.deleteAll();
        String hash = passwords.encode(PASSWORD);
        alice = user("alice", hash, Role.CUSTOMER);
        bob = user("bob", hash, Role.CUSTOMER);
        employee = user("staff", hash, Role.EMPLOYEE);
        admin = user("admin", hash, Role.ADMIN);
    }

    @Test
    void personalAndJointApplicationsReturnFlatDataAndAreVisibleToTheirOwners() throws Exception {
        long personal = apply(alice);
        String jointJson = mvc.perform(signedIn(mvc, post("/api/v1/accounts/jointapply"), alice.getUsername(), PASSWORD).param("jointOwnerUsername", " BOB "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", aMapWithSize(4)))
                .andExpect(jsonPath("$.userId").value(alice.getId()))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.balance").value(0))
                .andExpect(jsonPath("$.owners").doesNotExist())
                .andExpect(content().string(not(containsString("password"))))
                .andReturn().getResponse().getContentAsString();
        long joint = ((Number) JsonPath.read(jointJson, "$.id")).longValue();

        mvc.perform(signedIn(mvc, get("/api/v1/accounts"), alice.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].id").value(personal))
                .andExpect(jsonPath("$[1].id").value(joint));
        mvc.perform(signedIn(mvc, get("/api/v1/accounts"), bob.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(joint));
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}", joint), bob.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", contains("alice", "bob")));
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}", personal), employee.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", contains("alice")));
        mvc.perform(signedIn(mvc, get("/api/v1/customers/{id}/accounts", alice.getId()), employee.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0]", aMapWithSize(4)));
        // The adjacent user route remains owned by UserController, without ambiguous mappings.
        mvc.perform(signedIn(mvc, get("/api/v1/customers/{id}", alice.getId()), employee.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$.username").value("alice"));
    }

    @Test
    void employeeDecisionsAndMoneyRoutesPersistBalancesAndReturnUpdatedDtos() throws Exception {
        long source = apply(alice);
        long destination = apply(bob);
        mvc.perform(signedIn(mvc, get("/api/v1/applications"), employee.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0]", aMapWithSize(4)));
        approve(source);
        approve(destination);
        mvc.perform(signedIn(mvc, get("/api/v1/applications"), employee.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", empty()));

        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", source), alice.getUsername(), PASSWORD).param("amount", "100.00"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(100.00))
                .andExpect(jsonPath("$", aMapWithSize(4)));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/withdraw", source), alice.getUsername(), PASSWORD).param("amount", "20.00"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(80.00));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/transfer", source), alice.getUsername(), PASSWORD)
                        .param("toAccountId", Long.toString(destination)).param("amount", "30.00"))
                .andExpect(status().isOk()).andExpect(content().string(""));
        assertBalance(source, "50.00");
        assertBalance(destination, "30.00");
        mvc.perform(signedIn(mvc, put("/api/v1/applications/{id}", source), employee.getUsername(), PASSWORD).param("approve", "false"))
                .andExpect(status().isBadRequest());
        assertBalance(source, "50.00");
    }

    @Test
    void deniedAndPendingApplicationsRejectTransactions() throws Exception {
        long pending = apply(alice);
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", pending), alice.getUsername(), PASSWORD).param("amount", "10"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Transactions require an approved account."));
        mvc.perform(signedIn(mvc, put("/api/v1/applications/{id}", pending), employee.getUsername(), PASSWORD).param("approve", "false"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("DENIED"));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", pending), alice.getUsername(), PASSWORD).param("amount", "10"))
                .andExpect(status().isBadRequest());
        assertBalance(pending, "0.00");
    }

    @Test
    void jointOwnerCanTransactButUnrelatedCustomerCannotReadOrChangeAnAccount() throws Exception {
        BankAccountEntity joint = banking.applyForJointAccount(alice, bob.getUsername());
        banking.reviewApplication(employee, joint.getId(), true);
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", joint.getId()), bob.getUsername(), PASSWORD).param("amount", "15.00"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(15.00));
        long personal = apply(alice);
        approve(personal);
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}", personal), bob.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("You can only view your own accounts."));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", personal), bob.getUsername(), PASSWORD).param("amount", "10"))
                .andExpect(status().isBadRequest());
        assertBalance(personal, "0.00");
    }

    @Test
    void invalidMoneyAndFailedTransferLeavePersistedBalancesUnchanged() throws Exception {
        long source = apply(alice);
        long destination = apply(bob);
        approve(source);
        approve(destination);
        banking.deposit(alice, source, new BigDecimal("10.00"));
        for (String amount : List.of("-1", "0", "1.001", "100000000000000000")) {
            mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", source), alice.getUsername(), PASSWORD).param("amount", amount))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/withdraw", source), alice.getUsername(), PASSWORD).param("amount", "11"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("Insufficient funds."));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/transfer", source), alice.getUsername(), PASSWORD)
                        .param("toAccountId", Long.toString(destination)).param("amount", "11"))
                .andExpect(status().isBadRequest());
        assertBalance(source, "10.00");
        assertBalance(destination, "0.00");
    }

    @Test
    void allAccountRoutesRequireAnAuthenticatedSession() throws Exception {
        for (MockHttpServletRequestBuilder request : List.of(
                post("/api/v1/accounts"),
                post("/api/v1/accounts/jointapply").param("jointOwnerUsername", "bob"),
                get("/api/v1/accounts"), get("/api/v1/accounts/1"),
                get("/api/v1/accounts/1/details"), patch("/api/v1/accounts/1/close"),
                patch("/api/v1/accounts/1/deposit").param("amount", "1"),
                patch("/api/v1/accounts/1/withdraw").param("amount", "1"),
                patch("/api/v1/accounts/1/transfer").param("amount", "1").param("toAccountId", "2"),
                get("/api/v1/customers/1/accounts"), get("/api/v1/applications"),
                put("/api/v1/applications/1").param("approve", "true"))) {
            mvc.perform(withCsrf(mvc, request, null)).andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.status").value(401));
        }
        mvc.perform(get("/api/v1/accounts").header(HttpHeaders.AUTHORIZATION, "Basic legacy"))
                .andExpect(status().isUnauthorized());
        assertEquals(0, accounts.count());
    }

    @Test
    void customersCannotUseEmployeeOperationsAndEmployeesCannotOpenAccounts() throws Exception {
        for (UserEntity actor : List.of(alice)) {
            mvc.perform(signedIn(mvc, get("/api/v1/applications"), actor.getUsername(), PASSWORD))
                    .andExpect(status().isBadRequest());
            mvc.perform(signedIn(mvc, get("/api/v1/customers/{id}/accounts", bob.getId()), actor.getUsername(), PASSWORD))
                    .andExpect(status().isBadRequest());
            mvc.perform(signedIn(mvc, put("/api/v1/applications/1").param("approve", "true"), actor.getUsername(), PASSWORD))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(signedIn(mvc, post("/api/v1/accounts"), employee.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest());
        assertEquals(0, accounts.count());
    }

    @Test
    void adminCanReadAndTransactAcrossAllAccountsWithoutBeingAnOwner() throws Exception {
        long source = apply(alice);
        long destination = apply(bob);
        mvc.perform(signedIn(mvc, get("/api/v1/accounts"), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)));
        mvc.perform(signedIn(mvc, get("/api/v1/applications"), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(2)));
        for (long id : List.of(source, destination)) {
            mvc.perform(signedIn(mvc, put("/api/v1/applications/{id}", id).param("approve", "true"), admin.getUsername(), PASSWORD))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
        }
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", source).param("amount", "100"), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(100.00));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/withdraw", source).param("amount", "10"), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$.balance").value(90.00));
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/transfer", source).param("amount", "25")
                        .param("toAccountId", Long.toString(destination)), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk());
        assertBalance(source, "65.00");
        assertBalance(destination, "25.00");
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}/details", source), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", aMapWithSize(4)))
                .andExpect(jsonPath("$.balance").value(65.00));
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}", source), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$", contains("alice")));
        mvc.perform(signedIn(mvc, get("/api/v1/customers/{id}/accounts", bob.getId()), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$[0].id").value(destination));
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}/details", source), bob.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest());
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/{id}/details", source), alice.getUsername(), PASSWORD))
                .andExpect(status().isOk());
    }

    @Test
    void adminMayDenyApplicationsButStillCannotOverdrawOrTransactOnInactiveAccounts() throws Exception {
        long pending = apply(alice);
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/deposit", pending).param("amount", "10"), admin.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest());
        mvc.perform(signedIn(mvc, put("/api/v1/applications/{id}", pending).param("approve", "false"), admin.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("DENIED"));
        long empty = apply(bob);
        approve(empty);
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/withdraw", empty).param("amount", "1"), admin.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest());
        assertBalance(empty, "0.00");
    }

    @Test
    void closureRejectsNonAdminsAndNonzeroBalancesBeforeCallingPostgres() throws Exception {
        long account = apply(alice);
        approve(account);
        banking.deposit(alice, account, new BigDecimal("10"));
        for (UserEntity actor : List.of(alice, employee)) {
            mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/close", account), actor.getUsername(), PASSWORD))
                    .andExpect(status().isForbidden()).andExpect(jsonPath("$.status").value(403));
        }
        mvc.perform(signedIn(mvc, patch("/api/v1/accounts/{id}/close", account), admin.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.detail").value(
                        "An account must have a zero balance before closure."));
        assertBalance(account, "10.00");
    }

    @Test
    void malformedAndMissingParametersProduceLocalProblemDetails() throws Exception {
        for (MockHttpServletRequestBuilder request : List.of(
                post("/api/v1/accounts/jointapply"),
                get("/api/v1/accounts/not-a-number"), get("/api/v1/customers/invalid/accounts"),
                patch("/api/v1/accounts/1/deposit"),
                patch("/api/v1/accounts/1/deposit").param("amount", "not-money"),
                patch("/api/v1/accounts/1/transfer").param("amount", "1"),
                patch("/api/v1/accounts/1/transfer").param("amount", "1").param("toAccountId", "invalid"),
                put("/api/v1/applications/1"),
                put("/api/v1/applications/1").param("approve", "invalid"))) {
            mvc.perform(signedIn(mvc, request, alice.getUsername(), PASSWORD))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.status").value(400))
                    .andExpect(jsonPath("$.detail").value(
                            "Account/customer IDs and required query parameters must be valid."));
        }
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/0"), alice.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest());
        mvc.perform(signedIn(mvc, get("/api/v1/accounts/999999"), alice.getUsername(), PASSWORD))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.detail").value("Account not found."));
    }

    @Test
    void authControllerRoutesAreAbsentSoEmployeeCreationCannotBypassUserController() throws Exception {
        mvc.perform(signedIn(mvc, post("/api/v1/authentication/employees/register"), employee.getUsername(), PASSWORD))
                .andExpect(status().isNotFound());
        mvc.perform(signedIn(mvc, post("/api/v1/authentication/admins/register"), admin.getUsername(), PASSWORD))
                .andExpect(status().isNotFound());
        mvc.perform(signedIn(mvc, get("/api/v1/authentication/login"), admin.getUsername(), PASSWORD))
                .andExpect(status().isNotFound());
        assertEquals(4, users.count());
    }

    private UserEntity user(String username, String hash, Role role) {
        return users.saveAndFlush(new UserEntity(0, username, hash, "Test", "User",
                username + "@example.com", role));
    }


    private long apply(UserEntity actor) throws Exception {
        String json = mvc.perform(signedIn(mvc, post("/api/v1/accounts"), actor.getUsername(), PASSWORD))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$", aMapWithSize(4)))
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(json, "$.id")).longValue();
    }

    private void approve(long accountId) throws Exception {
        mvc.perform(signedIn(mvc, put("/api/v1/applications/{id}", accountId), employee.getUsername(), PASSWORD).param("approve", "true"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("APPROVED"));
    }

    private void assertBalance(long accountId, String expected) {
        assertEquals(new BigDecimal(expected), accounts.findById(accountId).orElseThrow().getBalance());
    }
}
