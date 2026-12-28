package io.dlrwee.kochbuch.recipetag.exception;

import java.util.UUID;

public class RecipeTagNotFoundException extends RuntimeException {

    public RecipeTagNotFoundException() {
        super();
    }

    public RecipeTagNotFoundException(UUID id) {
        super(createMessage(id));
    }

    public RecipeTagNotFoundException(Throwable cause) {
        super(cause);
    }

    public RecipeTagNotFoundException(UUID id, Throwable cause) {
        super(createMessage(id), cause);
    }

    private static String createMessage(UUID id) {
        return "Recipe tag with id '%s' was not found".formatted(id);
    }
}
