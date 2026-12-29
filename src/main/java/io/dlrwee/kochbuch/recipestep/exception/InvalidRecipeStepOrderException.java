package io.dlrwee.kochbuch.recipestep.exception;

import java.util.UUID;

public class InvalidRecipeStepOrderException extends RuntimeException {

    public InvalidRecipeStepOrderException() {
        super();
    }

    public InvalidRecipeStepOrderException(UUID recipeId) {
        super(createMessage(recipeId));
    }

    public InvalidRecipeStepOrderException(Throwable cause) {
        super(cause);
    }

    public InvalidRecipeStepOrderException(UUID recipeId, Throwable cause) {
        super(createMessage(recipeId), cause);
    }

    private static String createMessage(UUID recipeId) {
        return "Recipe step order for recipe with id '%s' must contain every step of the recipe exactly once"
                .formatted(recipeId);
    }
}
