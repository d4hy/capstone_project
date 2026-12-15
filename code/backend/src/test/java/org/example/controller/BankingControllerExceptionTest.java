package org.example.controller;

import org.example.entity.Role;
import org.example.entity.UserEntity;
import org.example.service.BankingService;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import java.security.Principal;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class BankingControllerExceptionTest {
    @Test
    void persistenceFailureIsHandledLocallyWithoutExposingDatabaseDetails() throws Exception {
        BankingService banking = mock(BankingService.class);
        CurrentUser currentUser = mock(CurrentUser.class);
        Principal principal = () -> "alice";
        UserEntity customer = new UserEntity(1, "alice", "unused-hash", "Alice", "Baker",
                "alice@example.com", Role.CUSTOMER);
        when(currentUser.require(principal)).thenReturn(customer);
        when(banking.getMyAccounts(customer)).thenThrow(
                new DataAccessResourceFailureException("Database unavailable: password=database-secret"));
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new BankingController(banking, currentUser)).build();

        mvc.perform(get("/api/v1/accounts").principal(principal))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.detail").value("The request could not be completed."))
                .andExpect(content().string(not(containsString("database-secret"))))
                .andExpect(content().string(not(containsString("Database unavailable"))));
    }
}
