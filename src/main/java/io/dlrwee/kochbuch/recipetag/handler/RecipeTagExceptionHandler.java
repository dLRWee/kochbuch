package io.dlrwee.kochbuch.recipetag.handler;

import io.dlrwee.kochbuch.recipetag.exception.RecipeTagAlreadyExistsException;
import io.dlrwee.kochbuch.recipetag.exception.RecipeTagInUseException;
import io.dlrwee.kochbuch.recipetag.exception.RecipeTagNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class RecipeTagExceptionHandler {

    @ExceptionHandler(exception = RecipeTagNotFoundException.class)
    public ErrorResponse handleNotFound(RecipeTagNotFoundException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.NOT_FOUND.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = RecipeTagAlreadyExistsException.class)
    public ErrorResponse handleAlreadyExists(RecipeTagAlreadyExistsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = RecipeTagInUseException.class)
    public ErrorResponse handleInUse(RecipeTagInUseException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }
}
