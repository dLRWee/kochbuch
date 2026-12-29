package io.dlrwee.kochbuch.auth.handler;

import io.dlrwee.kochbuch.auth.exception.InvalidCredentialsException;
import io.dlrwee.kochbuch.auth.exception.UserAlreadyExistsException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class AuthExceptionHandler {

    @ExceptionHandler(exception = UserAlreadyExistsException.class)
    public ErrorResponse handleUserAlreadyExists(UserAlreadyExistsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = InvalidCredentialsException.class)
    public ErrorResponse handleInvalidCredentials(InvalidCredentialsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.UNAUTHORIZED.value()),
                exception.getMessage()
        );
    }
}
