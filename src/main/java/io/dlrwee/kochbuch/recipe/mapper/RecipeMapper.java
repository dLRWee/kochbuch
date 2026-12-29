package io.dlrwee.kochbuch.recipe.mapper;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.user.entity.User;

public interface RecipeMapper {

    Recipe toEntity(CreateRecipeRequest request, User owner);
    RecipeResponse toResponse(Recipe recipe);
    void updateEntity(Recipe recipe, UpdateRecipeRequest request);
}
