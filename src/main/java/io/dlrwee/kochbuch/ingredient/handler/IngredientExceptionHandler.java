package io.dlrwee.kochbuch.ingredient.handler;

import io.dlrwee.kochbuch.ingredient.exception.IngredientAlreadyExistsException;
import io.dlrwee.kochbuch.ingredient.exception.IngredientInUseException;
import io.dlrwee.kochbuch.ingredient.exception.IngredientNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class IngredientExceptionHandler {

    @ExceptionHandler(exception = IngredientNotFoundException.class)
    public ErrorResponse handleNotFound(IngredientNotFoundException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.NOT_FOUND.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = IngredientAlreadyExistsException.class)
    public ErrorResponse handleAlreadyExists(IngredientAlreadyExistsException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }

    @ExceptionHandler(exception = IngredientInUseException.class)
    public ErrorResponse handleInUse(IngredientInUseException exception) {
        return ErrorResponse.create(
                exception,
                HttpStatusCode.valueOf(HttpStatus.CONFLICT.value()),
                exception.getMessage()
        );
    }
}
