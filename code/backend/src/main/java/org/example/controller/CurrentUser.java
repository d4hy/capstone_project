package org.example.controller;

import org.example.entity.UserEntity;
import org.example.exception.UnauthorizedException;
import org.example.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.security.Principal;

@Component
class CurrentUser {
    private final UserRepository users;

    CurrentUser(UserRepository users) {
        this.users = users;
    }

    UserEntity require(Principal principal) {
        // MVC gets this principal from Spring Security's restored context. The database lookup
        // gives each service the current role and lets a deleted user lose access immediately.
        if (principal instanceof Authentication authentication && authentication.getPrincipal() instanceof Long id) {
            return users.findById(id).orElseThrow(UnauthorizedException::new);
        }
        throw new UnauthorizedException();
    }
}
