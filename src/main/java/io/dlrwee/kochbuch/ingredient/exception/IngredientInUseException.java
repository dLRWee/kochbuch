package io.dlrwee.kochbuch.ingredient.exception;

import java.util.UUID;

public class IngredientInUseException extends RuntimeException {

    public IngredientInUseException() {
        super();
    }

    public IngredientInUseException(UUID id) {
        super(createMessage(id));
    }

    public IngredientInUseException(Throwable cause) {
        super(cause);
    }

    public IngredientInUseException(UUID id, Throwable cause) {
        super(createMessage(id), cause);
    }

    private static String createMessage(UUID id) {
        return "Ingredient with id '%s' is used in recipe ingredients".formatted(id);
    }
}
