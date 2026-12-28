package io.dlrwee.kochbuch.recipe.dto;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateRecipeRequest(

        @NotBlank
        @Size(max = Recipe.TITLE_MAX_LENGTH)
        String title
) {

    public UpdateRecipeRequest {
        if (title != null) {
            title = title.strip();
        }
    }
}
