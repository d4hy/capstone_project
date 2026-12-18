package org.example.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Configures password hashing for the banking application using Argon2id.
 * Spring processes {@code @Configuration} at startup and registers the object returned
 * by {@code @Bean} as a shared PasswordEncoder that AuthService receives through
 * constructor injection.
 *
 * During registration, encode() generates a random salt and returns an encoded hash
 * containing the algorithm, cost parameters, salt, and digest for storage in PostgreSQL.
 * During login, matches() uses the stored salt and parameters to verify the submitted
 * password. The original password is never persisted.
 *
 * Argon2id makes password guessing expensive by combining computational work with
 * configurable memory usage. SecurityConfig handles authentication and session management.
 */
@Configuration
public class PasswordConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        // 16-byte salt, 32-byte digest, one lane, 19 MiB memory, two iterations.
        return new Argon2PasswordEncoder(16, 32, 1, 19 * 1024, 2);
    }
}
