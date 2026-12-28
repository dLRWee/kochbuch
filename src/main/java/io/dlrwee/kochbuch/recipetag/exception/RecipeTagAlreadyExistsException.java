package io.dlrwee.kochbuch.recipetag.exception;

public class RecipeTagAlreadyExistsException extends RuntimeException {

    public RecipeTagAlreadyExistsException() {
        super();
    }

    public RecipeTagAlreadyExistsException(String title) {
        super(createMessage(title));
    }

    public RecipeTagAlreadyExistsException(Throwable cause) {
        super(cause);
    }

    public RecipeTagAlreadyExistsException(String title, Throwable cause) {
        super(createMessage(title), cause);
    }

    private static String createMessage(String title) {
        return "Recipe tag with title '%s' already exists".formatted(title);
    }
}
