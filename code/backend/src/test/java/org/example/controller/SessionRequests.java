package org.example.controller;

import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.json.JsonMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

final class SessionRequests {
    private static final JsonMapper JSON = new JsonMapper();

    private SessionRequests() {}

    static MockHttpServletRequestBuilder withCsrf(MockMvc mvc, MockHttpServletRequestBuilder request,
                                                   MockHttpSession session) throws Exception {
        var readToken = get("/api/v1/csrf");
        if (session != null) {
            readToken.session(session);
        }
        var result = mvc.perform(readToken).andExpect(status().isOk()).andReturn();
        var csrf = JSON.readTree(result.getResponse().getContentAsString());
        return request.session((MockHttpSession) result.getRequest().getSession(false))
                .header(csrf.get("headerName").asText(), csrf.get("token").asText())
                .with(mockRequest -> {
                    // Model the cookie the browser would send. The fixation strategy checks
                    // whether the client supplied a valid existing session ID before rotation.
                    mockRequest.setRequestedSessionId(mockRequest.getSession(false).getId());
                    mockRequest.setRequestedSessionIdValid(true);
                    return mockRequest;
                });
    }

    static ResultActions login(MockMvc mvc, String username, String password, MockHttpSession session)
            throws Exception {
        return mvc.perform(withCsrf(mvc, post("/api/v1/login")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .param("username", username).param("password", password), session));
    }

    static MockHttpServletRequestBuilder signedIn(MockMvc mvc, MockHttpServletRequestBuilder request,
                                                   String username, String password) throws Exception {
        var login = login(mvc, username, password, null).andExpect(status().isNoContent()).andReturn();
        return withCsrf(mvc, request, (MockHttpSession) login.getRequest().getSession(false));
    }
}
