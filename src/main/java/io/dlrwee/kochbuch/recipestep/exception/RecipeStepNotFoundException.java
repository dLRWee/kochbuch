package io.dlrwee.kochbuch.recipestep.exception;

import java.util.UUID;

public class RecipeStepNotFoundException extends RuntimeException {

    public RecipeStepNotFoundException() {
        super();
    }

    public RecipeStepNotFoundException(UUID recipeId, UUID id) {
        super(createMessage(recipeId, id));
    }

    public RecipeStepNotFoundException(Throwable cause) {
        super(cause);
    }

    public RecipeStepNotFoundException(UUID recipeId, UUID id, Throwable cause) {
        super(createMessage(recipeId, id), cause);
    }

    private static String createMessage(UUID recipeId, UUID id) {
        return "Recipe step with id '%s' that belongs to recipe with id '%s' was not found"
                .formatted(id, recipeId);
    }
}
