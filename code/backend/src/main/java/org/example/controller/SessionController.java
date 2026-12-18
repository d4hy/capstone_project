package org.example.controller;

import org.example.controller.dto.UserResponse;
import org.example.exception.UnauthorizedException;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1")
public class SessionController {
    private final CurrentUser currentUser;

    SessionController(CurrentUser currentUser) {
        this.currentUser = currentUser;
    }

    @GetMapping("/csrf")
    public CsrfResponse csrf(CsrfToken csrf) {
        // Reading the token materializes Spring Security's deferred token. A fresh read is
        // needed after login or logout because Spring clears the old underlying token.
        return new CsrfResponse(csrf.getHeaderName(), csrf.getToken());
    }

    @GetMapping("/me")
    public UserResponse me(Principal principal) {
        try {
            return UserResponse.from(currentUser.require(principal));
        } catch (UnauthorizedException exception) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, exception.getMessage());
        }
    }

    public record CsrfResponse(String headerName, String token) {}
}
