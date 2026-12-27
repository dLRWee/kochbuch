package io.dlrwee.kochbuch.ingredient.exception;

public class IngredientAlreadyExistsException extends RuntimeException {

    public IngredientAlreadyExistsException() {
        super();
    }

    public IngredientAlreadyExistsException(String title) {
        super(createMessage(title));
    }

    public IngredientAlreadyExistsException(Throwable cause) {
        super(cause);
    }

    public IngredientAlreadyExistsException(String title, Throwable cause) {
        super(createMessage(title), cause);
    }

    private static String createMessage(String title) {
        return "Ingredient with title '%s' already exists".formatted(title);
    }
}
