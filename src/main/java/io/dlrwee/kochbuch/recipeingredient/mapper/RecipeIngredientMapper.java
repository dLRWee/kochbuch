package io.dlrwee.kochbuch.recipeingredient.mapper;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipeingredient.dto.CreateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.dto.RecipeIngredientResponse;
import io.dlrwee.kochbuch.recipeingredient.dto.UpdateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.entity.RecipeIngredient;

public interface RecipeIngredientMapper {

    RecipeIngredient toEntity(CreateRecipeIngredientRequest request, Recipe recipe, Ingredient ingredient);
    RecipeIngredientResponse toResponse(RecipeIngredient recipeIngredient);
    void updateEntity(RecipeIngredient recipeIngredient, UpdateRecipeIngredientRequest request);
}
