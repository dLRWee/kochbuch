package io.dlrwee.kochbuch.recipe.exception;

public class RecipeAlreadyExistsException extends RuntimeException {

    public RecipeAlreadyExistsException() {
        super();
    }

    public RecipeAlreadyExistsException(String title) {
        super(createMessage(title));
    }

    public RecipeAlreadyExistsException(Throwable cause) {
        super(cause);
    }

    public RecipeAlreadyExistsException(String title, Throwable cause) {
        super(createMessage(title), cause);
    }

    private static String createMessage(String title) {
        return "Recipe with title '%s' already exists".formatted(title);
    }
}
