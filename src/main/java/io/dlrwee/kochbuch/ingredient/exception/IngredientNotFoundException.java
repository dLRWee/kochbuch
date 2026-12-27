package io.dlrwee.kochbuch.ingredient.exception;

import java.util.UUID;

public class IngredientNotFoundException extends RuntimeException {

    public IngredientNotFoundException() {
        super();
    }

    public IngredientNotFoundException(UUID id) {
        super(createMessage(id));
    }

    public IngredientNotFoundException(Throwable cause) {
        super(cause);
    }

    public IngredientNotFoundException(UUID id, Throwable cause) {
        super(createMessage(id), cause);
    }

    private static String createMessage(UUID id) {
        return "Ingredient with id '%s' was not found".formatted(id);
    }
}
