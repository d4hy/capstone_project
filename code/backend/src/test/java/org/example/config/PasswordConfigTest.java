package org.example.config;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class PasswordConfigTest {
    private static final String LEGACY_HASH =
            "pbkdf2_sha256$210000$MDEyMzQ1Njc4OWFiY2RlZg==$97TZWHZhs8jj7183k39lFFl1m4krCZMARgkmrU5fPgU=";
    private final PasswordEncoder passwords = new PasswordConfig().passwordEncoder();

    @Test
    void newHashesUseArgon2idWithFreshSaltsAndConfiguredParameters() {
        String password = "test-password:with-colon";
        String first = passwords.encode(password);
        String second = passwords.encode(password);

        assertTrue(first.startsWith("$argon2id$v=19$m=19456,t=2,p=1$"));
        assertNotEquals(first, second);
        assertNotEquals(password, first);
        assertTrue(passwords.matches(password, first));
        assertTrue(passwords.matches(password, second));
        assertFalse(passwords.matches("wrong-password", first));
        assertFalse(passwords.upgradeEncoding(first));
    }

    @Test
    void legacyHashesCannotAuthenticate() {
        assertFalse(passwords.matches("test-password:with-colon", LEGACY_HASH));
    }

    @Test
    void argon2idPreservesLongAndUnicodePasswords() {
        String commonPrefix = "é".repeat(72);
        String password = commonPrefix + "first";
        String hash = passwords.encode(password);

        assertTrue(passwords.matches(password, hash));
        assertFalse(passwords.matches(commonPrefix + "other", hash));
    }

    @Test
    void weakerArgon2ParametersAreMarkedForUpgrade() {
        var previousEncoder = new Argon2PasswordEncoder(16, 32, 1, 4096, 1);
        String hash = previousEncoder.encode("test-password");

        assertTrue(passwords.matches("test-password", hash));
        assertTrue(passwords.upgradeEncoding(hash));
    }

    @Test
    void missingOrMalformedHashesCannotAuthenticate() {
        for (String invalid : new String[]{"", "test-password", "$argon2id$invalid",
                "pbkdf2_sha256$invalid", "pbkdf2_sha256$1000001$salt$hash"}) {
            assertFalse(passwords.matches("test-password", invalid));
        }
    }
}
