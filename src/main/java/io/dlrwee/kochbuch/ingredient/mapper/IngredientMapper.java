package io.dlrwee.kochbuch.ingredient.mapper;

import io.dlrwee.kochbuch.ingredient.dto.CreateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.dto.IngredientResponse;
import io.dlrwee.kochbuch.ingredient.dto.UpdateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import io.dlrwee.kochbuch.user.entity.User;

public interface IngredientMapper {

    Ingredient toEntity(CreateIngredientRequest request, User owner);
    IngredientResponse toResponse(Ingredient ingredient);
    void updateEntity(Ingredient ingredient, UpdateIngredientRequest request);
}
