package io.dlrwee.kochbuch.recipestep.mapper;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipestep.dto.CreateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.dto.RecipeStepResponse;
import io.dlrwee.kochbuch.recipestep.dto.UpdateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.entity.RecipeStep;

public interface RecipeStepMapper {

    RecipeStep toEntity(CreateRecipeStepRequest request, Recipe recipe, Integer orderNumber);
    RecipeStepResponse toResponse(RecipeStep recipeStep);
    void updateEntity(RecipeStep recipeStep, UpdateRecipeStepRequest request);
}
