package io.dlrwee.kochbuch.recipestep.handler;

import io.dlrwee.kochbuch.recipestep.exception.InvalidRecipeStepOrderException;
import io.dlrwee.kochbuch.recipestep.exception.RecipeStepNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class RecipeStepExceptionHandler {

    @ExceptionHandler(exception = RecipeStepNotFoundException.class)
    public ErrorResponse handleNotFound(RecipeStepNotFoundException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.NOT_FOUND.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = InvalidRecipeStepOrderException.class)
    public ErrorResponse handleInvalidOrder(InvalidRecipeStepOrderException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.BAD_REQUEST.value()),
                exception.getMessage()
        );
    }
}
