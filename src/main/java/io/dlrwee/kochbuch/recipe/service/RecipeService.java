package io.dlrwee.kochbuch.recipe.service;

import io.dlrwee.kochbuch.recipe.dto.CreateRecipeRequest;
import io.dlrwee.kochbuch.recipe.dto.RecipeResponse;
import io.dlrwee.kochbuch.recipe.dto.UpdateRecipeRequest;
import io.dlrwee.kochbuch.recipetag.dto.RecipeTagResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface RecipeService {

    RecipeResponse createRecipe(CreateRecipeRequest request);
    Page<RecipeResponse> getAllRecipes(Pageable pageable);
    RecipeResponse getRecipe(UUID id);
    RecipeResponse updateRecipe(UUID id, UpdateRecipeRequest request);
    void deleteRecipe(UUID id);

    List<RecipeTagResponse> getAllTagsOfRecipe(UUID recipeId);
    void addTagToRecipe(UUID recipeId, UUID tagId);
    void removeTagFromRecipe(UUID recipeId, UUID tagId);
}
