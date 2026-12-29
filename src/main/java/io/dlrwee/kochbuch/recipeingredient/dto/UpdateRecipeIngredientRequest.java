package io.dlrwee.kochbuch.recipeingredient.dto;

import io.dlrwee.kochbuch.recipeingredient.entity.MeasurementUnit;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record UpdateRecipeIngredientRequest(

        @NotNull
        @Digits(integer = 7, fraction = 3)
        @Positive
        BigDecimal amount,

        @NotNull
        MeasurementUnit measurementUnit
) { }
