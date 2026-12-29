package io.dlrwee.kochbuch.recipestep.dto;

import io.dlrwee.kochbuch.recipestep.entity.RecipeStep;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateRecipeStepRequest(

        @NotBlank
        @Size(max = RecipeStep.DESCRIPTION_MAX_LENGTH)
        String description
) {

    public UpdateRecipeStepRequest {
        if (description != null) {
            description = description.strip();
        }
    }
}
