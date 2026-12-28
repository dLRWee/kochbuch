package io.dlrwee.kochbuch.recipe.exception;

import java.util.UUID;

public class TooManyTagsException extends RuntimeException {

    public TooManyTagsException() {
        super();
    }

    public TooManyTagsException(UUID recipeId, int maxTags) {
        super(createMessage(recipeId, maxTags));
    }

    public TooManyTagsException(Throwable cause) {
        super(cause);
    }

    public TooManyTagsException(UUID recipeId, int maxTags, Throwable cause) {
        super(createMessage(recipeId, maxTags), cause);
    }

    private static String createMessage(UUID recipeId, int maxTags) {
        return "Recipe with id '%s' already has maximum amount of tags (%d)".formatted(recipeId, maxTags);
    }
}
