package io.dlrwee.kochbuch.recipestep.service;

import io.dlrwee.kochbuch.recipestep.dto.CreateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.dto.RecipeStepResponse;
import io.dlrwee.kochbuch.recipestep.dto.ReorderRecipeStepsRequest;
import io.dlrwee.kochbuch.recipestep.dto.UpdateRecipeStepRequest;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.UUID;

public interface RecipeStepService {

    RecipeStepResponse createRecipeStep(UUID recipeId, CreateRecipeStepRequest request);
    List<RecipeStepResponse> getAllRecipeSteps(UUID recipeId, Sort sort);
    RecipeStepResponse getRecipeStep(UUID recipeId, UUID id);
    RecipeStepResponse updateRecipeStep(UUID recipeId, UUID id, UpdateRecipeStepRequest request);
    void reorderRecipeSteps(UUID recipeId, ReorderRecipeStepsRequest request);
    void deleteRecipeStep(UUID recipeId, UUID id);
}
