package org.example.exception;

/** Maps an unusable authenticated identity to 401. */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException() {
        super("Valid banking user credentials are required.");
    }
}
