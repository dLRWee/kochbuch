package io.dlrwee.kochbuch.recipetag.exception;

import java.util.UUID;

public class RecipeTagInUseException extends RuntimeException {

    public RecipeTagInUseException() {
        super();
    }

    public RecipeTagInUseException(UUID id) {
        super(createMessage(id));
    }

    public RecipeTagInUseException(Throwable cause) {
        super(cause);
    }

    public RecipeTagInUseException(UUID id, Throwable cause) {
        super(createMessage(id), cause);
    }

    private static String createMessage(UUID id) {
        return "Recipe tag with id '%s' is used in recipes".formatted(id);
    }
}
