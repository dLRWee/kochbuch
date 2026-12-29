package io.dlrwee.kochbuch.recipeingredient.dto;

import io.dlrwee.kochbuch.recipeingredient.entity.MeasurementUnit;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.util.UUID;

public record CreateRecipeIngredientRequest(

        @NotNull
        UUID ingredientId,

        @NotNull
        @Digits(integer = 7, fraction = 3)
        @Positive
        BigDecimal amount,

        @NotNull
        MeasurementUnit measurementUnit
) { }
