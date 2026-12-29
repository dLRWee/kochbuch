package io.dlrwee.kochbuch.recipeingredient.dto;

import io.dlrwee.kochbuch.ingredient.dto.IngredientResponse;
import io.dlrwee.kochbuch.recipeingredient.entity.MeasurementUnit;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record RecipeIngredientResponse(

        UUID id,
        IngredientResponse ingredient,
        BigDecimal amount,
        MeasurementUnit measurementUnit,
        Instant updatedAt,
        Instant createdAt
) { }
