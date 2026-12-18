package org.example.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class PasswordConfig {
    @Bean
    public PasswordEncoder passwordEncoder() {
        // 16-byte salt, 32-byte digest, one lane, 19 MiB memory, two iterations.
        return new Argon2PasswordEncoder(16, 32, 1, 19 * 1024, 2);
    }
}
