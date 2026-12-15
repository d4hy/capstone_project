package org.example.config;

import jakarta.servlet.http.HttpServletResponse;
import org.example.exception.ValidationException;
import org.example.service.AuthService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.SecurityFilterChain;

import java.io.IOException;
import java.util.List;

/**
 * Configures session-based authentication for {@code /api/**}. Spring Security runs this filter
 * chain before MVC controllers. On sign-in, the login filter delegates password verification to
 * the bank authentication provider, rotates the session ID, and saves the signed-in user's ID in
 * the session's security context. Later requests carry the session cookie so Spring can restore
 * that identity. The CSRF filter also requires a token on writes, including sign-in and sign-out.
 * Signing out invalidates the session. Controllers resolve the current user from the restored
 * identity, and the banking services enforce role and account ownership rules.
 */
@Configuration
public class SecurityConfig {
    @Bean
    AuthenticationProvider bankAuthenticationProvider(AuthService auth) {
        return new AuthenticationProvider() {
            @Override
            public Authentication authenticate(Authentication request) {
                try {
                    // The login filter creates an untrusted token from the submitted form. This
                    // provider validates it using the existing PBKDF2 hashes and returns a trusted
                    // token with just the user's ID. Passwords and JPA entities never enter the session.
                    long userId = auth.login(request.getName(), (String) request.getCredentials()).getId();
                    return UsernamePasswordAuthenticationToken.authenticated(userId, null, List.of());
                } catch (ValidationException exception) {
                    throw new BadCredentialsException("Invalid username or password.", exception);
                }
            }

            @Override
            public boolean supports(Class<?> type) {
                return UsernamePasswordAuthenticationToken.class.isAssignableFrom(type);
            }
        };
    }

    @Bean
    SecurityFilterChain apiSecurity(HttpSecurity http, AuthenticationProvider bankAuthenticationProvider)
            throws Exception {
        return http
                .securityMatcher("/api/**")
                .authenticationProvider(bankAuthenticationProvider)
                // The CSRF token lives in the session. React reads a masked copy from /csrf and
                // echoes it in a header on writes, including login and logout. The browser sends
                // the session cookie automatically, so the cookie alone cannot prove user intent.
                .csrf(Customizer.withDefaults())
                .authorizeHttpRequests(access -> access
                        .requestMatchers(HttpMethod.GET, "/api/v1/csrf").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/login", "/api/v1/customers").permitAll()
                        .anyRequest().authenticated())
                // Unlike a server-rendered form, the SPA handles navigation after a 204 or 401.
                // Spring's filter saves the SecurityContext after login and restores it on later
                // requests with the session cookie. Disabling request caching avoids storing a
                // protected request for a browser redirect the SPA never uses.
                .requestCache(cache -> cache.disable())
                .formLogin(login -> login.loginProcessingUrl("/api/v1/login")
                        .successHandler((request, response, actor) -> response.setStatus(204))
                        .failureHandler((request, response, failure) ->
                                problem(response, HttpStatus.UNAUTHORIZED, "Invalid username or password.")))
                // A browser may already have an anonymous session from GET /csrf. Rotate its ID
                // at sign-in so the old ID cannot identify the newly authenticated session.
                .sessionManagement(session -> session.sessionFixation(fixation -> fixation.changeSessionId()))
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, failure) ->
                                problem(response, HttpStatus.UNAUTHORIZED, "Sign in to continue."))
                        .accessDeniedHandler((request, response, failure) ->
                                problem(response, HttpStatus.FORBIDDEN, "Request denied. Check the CSRF token.")))
                // Spring's logout filter invalidates the server session and clears the context.
                // Expiring the browser cookie also removes the now-invalid session ID locally.
                .logout(logout -> logout.logoutUrl("/api/v1/logout").deleteCookies("JSESSIONID")
                        .logoutSuccessHandler((request, response, actor) -> response.setStatus(204)))
                .build();
    }

    private static void problem(HttpServletResponse response, HttpStatus status, String detail) throws IOException {
        response.setStatus(status.value());
        response.setContentType("application/problem+json");
        // All values here come from fixed server strings, outside the MVC exception handlers.
        response.getWriter().write("""
                {"status":%d,"title":"%s","detail":"%s"}
                """.formatted(status.value(), status.getReasonPhrase(), detail));
    }
}
