package io.dlrwee.kochbuch.recipeingredient.exception;

import java.util.UUID;

public class RecipeIngredientNotFoundException extends RuntimeException {

    public RecipeIngredientNotFoundException() {
        super();
    }

    public RecipeIngredientNotFoundException(UUID recipeId, UUID id) {
        super(createMessage(recipeId, id));
    }

    public RecipeIngredientNotFoundException(Throwable cause) {
        super(cause);
    }

    public RecipeIngredientNotFoundException(UUID recipeId, UUID id, Throwable cause) {
        super(createMessage(recipeId, id), cause);
    }

    private static String createMessage(UUID recipeId, UUID id) {
        return "Recipe ingredient with id '%s' that belongs to recipe with id '%s' was not found"
                .formatted(id, recipeId);
    }
}
