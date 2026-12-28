package io.dlrwee.kochbuch.recipetag.dto;

import io.dlrwee.kochbuch.recipetag.entity.RecipeTag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateRecipeTagRequest(

        @NotBlank
        @Size(max = RecipeTag.TITLE_MAX_LENGTH)
        String title
) {

    public CreateRecipeTagRequest {
        if (title != null) {
            title = title.strip();
        }
    }
}
