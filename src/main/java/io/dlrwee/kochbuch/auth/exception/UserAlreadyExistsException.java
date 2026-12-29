package io.dlrwee.kochbuch.auth.exception;

public class UserAlreadyExistsException extends RuntimeException {

    public UserAlreadyExistsException() {
        super();
    }

    public UserAlreadyExistsException(String username) {
        super(createMessage(username));
    }

    public UserAlreadyExistsException(Throwable cause) {
        super(cause);
    }

    public UserAlreadyExistsException(String username, Throwable cause) {
        super(createMessage(username), cause);
    }

    private static String createMessage(String username) {
        return "User with username '%s' already exists".formatted(username);
    }
}
