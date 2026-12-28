package io.dlrwee.kochbuch.recipe.mapper;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipe.entity.Recipe;

public interface RecipeMapper {

    Recipe toEntity(CreateRecipeRequest request);
    RecipeResponse toResponse(Recipe recipe);
    void updateEntity(Recipe recipe, UpdateRecipeRequest request);
}
