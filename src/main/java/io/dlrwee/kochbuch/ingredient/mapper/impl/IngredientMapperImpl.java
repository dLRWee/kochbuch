package io.dlrwee.kochbuch.ingredient.mapper.impl;

import io.dlrwee.kochbuch.ingredient.dto.CreateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.dto.IngredientResponse;
import io.dlrwee.kochbuch.ingredient.dto.UpdateIngredientRequest;
import io.dlrwee.kochbuch.ingredient.entity.Ingredient;
import io.dlrwee.kochbuch.ingredient.mapper.IngredientMapper;
import org.springframework.stereotype.Component;

@Component
public class IngredientMapperImpl implements IngredientMapper {

    @Override
    public Ingredient toEntity(CreateIngredientRequest request) {
        return new Ingredient(request.title());
    }

    @Override
    public IngredientResponse toResponse(Ingredient ingredient) {
        return new IngredientResponse(
                ingredient.getId(),
                ingredient.getTitle(),
                ingredient.getUpdatedAt(),
                ingredient.getCreatedAt()
        );
    }

    @Override
    public void updateEntity(Ingredient ingredient, UpdateIngredientRequest request) {
        ingredient.rename(request.title());
    }
}
