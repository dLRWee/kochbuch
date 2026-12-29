package io.dlrwee.kochbuch.recipestep.mapper.impl;

import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipestep.dto.CreateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.dto.RecipeStepResponse;
import io.dlrwee.kochbuch.recipestep.dto.UpdateRecipeStepRequest;
import io.dlrwee.kochbuch.recipestep.entity.RecipeStep;
import io.dlrwee.kochbuch.recipestep.mapper.RecipeStepMapper;
import org.springframework.stereotype.Component;

@Component
public class RecipeStepMapperImpl implements RecipeStepMapper {

    @Override
    public RecipeStep toEntity(CreateRecipeStepRequest request, Recipe recipe, Integer orderNumber) {
        return new RecipeStep(
                recipe,
                orderNumber,
                request.description()
        );
    }

    @Override
    public RecipeStepResponse toResponse(RecipeStep recipeStep) {
        return new RecipeStepResponse(
                recipeStep.getId(),
                recipeStep.getOrderNumber(),
                recipeStep.getDescription(),
                recipeStep.getUpdatedAt(),
                recipeStep.getCreatedAt()
        );
    }

    @Override
    public void updateEntity(RecipeStep recipeStep, UpdateRecipeStepRequest request) {
        recipeStep.changeDescription(request.description());
    }
}
