package io.dlrwee.kochbuch.recipeingredient.exception;

import java.util.UUID;

public class RecipeIngredientAlreadyExistsException extends RuntimeException {

    public RecipeIngredientAlreadyExistsException() {
        super();
    }

    public RecipeIngredientAlreadyExistsException(UUID recipeId, UUID ingredientId) {
        super(createMessage(recipeId, ingredientId));
    }

    public RecipeIngredientAlreadyExistsException(Throwable cause) {
        super(cause);
    }

    public RecipeIngredientAlreadyExistsException(UUID recipeId, UUID ingredientId, Throwable cause) {
        super(createMessage(recipeId, ingredientId), cause);
    }

    private static String createMessage(UUID recipeId, UUID ingredientId) {
        return "Recipe ingredient that belongs to recipe with id '%s' and has ingredient with id '%s' already exists"
                .formatted(recipeId, ingredientId);
    }
}
