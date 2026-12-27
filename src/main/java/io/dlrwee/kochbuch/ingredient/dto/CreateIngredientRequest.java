package io.dlrwee.kochbuch.ingredient.dto;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateIngredientRequest(

        @NotBlank
        @Size(max = Ingredient.TITLE_MAX_LENGTH)
        String title
) {

    public CreateIngredientRequest {
        if (title != null) {
            title = title.strip();
        }
    }
}
