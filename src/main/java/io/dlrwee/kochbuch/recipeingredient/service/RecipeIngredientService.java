package io.dlrwee.kochbuch.recipeingredient.service;

import io.dlrwee.kochbuch.recipeingredient.dto.CreateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.dto.RecipeIngredientResponse;
import io.dlrwee.kochbuch.recipeingredient.dto.UpdateRecipeIngredientRequest;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.UUID;

public interface RecipeIngredientService {

    RecipeIngredientResponse createRecipeIngredient(UUID recipeId, CreateRecipeIngredientRequest request);
    List<RecipeIngredientResponse> getAllRecipeIngredients(UUID recipeId, Sort sort);
    RecipeIngredientResponse getRecipeIngredient(UUID recipeId, UUID id);
    RecipeIngredientResponse updateRecipeIngredient(UUID recipeId, UUID id, UpdateRecipeIngredientRequest request);
    void deleteRecipeIngredient(UUID recipeId, UUID id);
}
