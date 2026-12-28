package io.dlrwee.kochbuch.recipe.handler;

import io.dlrwee.kochbuch.recipe.exception.RecipeAlreadyExistsException;
import io.dlrwee.kochbuch.recipe.exception.RecipeNotFoundException;
import io.dlrwee.kochbuch.recipe.exception.TooManyTagsException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class RecipeExceptionHandler {

    @ExceptionHandler(exception = RecipeNotFoundException.class)
    public ErrorResponse handleNotFound(RecipeNotFoundException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.NOT_FOUND.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = RecipeAlreadyExistsException.class)
    public ErrorResponse handleAlreadyExists(RecipeAlreadyExistsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = TooManyTagsException.class)
    public ErrorResponse handleTooManyTags(TooManyTagsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }
}
