package io.dlrwee.kochbuch.ingredient.dto;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateIngredientRequest(

        @NotBlank
        @Size(max = Ingredient.TITLE_MAX_LENGTH)
        String title
) {

    public UpdateIngredientRequest {
        if (title != null) {
            title = title.strip();
        }
    }
}
