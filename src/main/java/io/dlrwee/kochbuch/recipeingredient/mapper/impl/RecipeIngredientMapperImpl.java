package io.dlrwee.kochbuch.recipeingredient.mapper.impl;

import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import io.dlrwee.kochbuch.ingredient.mapper.IngredientMapper;
import io.dlrwee.kochbuch.recipe.entity.Recipe;
import io.dlrwee.kochbuch.recipeingredient.dto.CreateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.dto.RecipeIngredientResponse;
import io.dlrwee.kochbuch.recipeingredient.dto.UpdateRecipeIngredientRequest;
import io.dlrwee.kochbuch.recipeingredient.entity.RecipeIngredient;
import io.dlrwee.kochbuch.recipeingredient.mapper.RecipeIngredientMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class RecipeIngredientMapperImpl implements RecipeIngredientMapper {

    private final IngredientMapper ingredientMapper;

    @Override
    public RecipeIngredient toEntity(CreateRecipeIngredientRequest request, Recipe recipe, Ingredient ingredient) {
        return new RecipeIngredient(
                recipe,
                ingredient,
                request.amount(),
                request.measurementUnit()
        );
    }

    @Override
    public RecipeIngredientResponse toResponse(RecipeIngredient recipeIngredient) {
        return new RecipeIngredientResponse(
                recipeIngredient.getId(),
                ingredientMapper.toResponse(recipeIngredient.getIngredient()),
                recipeIngredient.getAmount(),
                recipeIngredient.getMeasurementUnit(),
                recipeIngredient.getUpdatedAt(),
                recipeIngredient.getCreatedAt()
        );
    }

    @Override
    public void updateEntity(RecipeIngredient recipeIngredient, UpdateRecipeIngredientRequest request) {
        recipeIngredient.changeAmount(request.amount());
        recipeIngredient.changeMeasurementUnit(request.measurementUnit());
    }
}
