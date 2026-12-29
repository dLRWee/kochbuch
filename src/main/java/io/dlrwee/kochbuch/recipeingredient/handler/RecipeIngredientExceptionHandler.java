package io.dlrwee.kochbuch.recipeingredient.handler;

import io.dlrwee.kochbuch.recipeingredient.exception.RecipeIngredientAlreadyExistsException;
import io.dlrwee.kochbuch.recipeingredient.exception.RecipeIngredientNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class RecipeIngredientExceptionHandler {

    @ExceptionHandler(exception = RecipeIngredientNotFoundException.class)
    public ErrorResponse handleNotFound(RecipeIngredientNotFoundException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.NOT_FOUND.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = RecipeIngredientAlreadyExistsException.class)
    public ErrorResponse handleAlreadyExists(RecipeIngredientAlreadyExistsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }
}
