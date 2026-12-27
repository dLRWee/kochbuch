package io.dlrwee.kochbuch.ingredient.dto;

import java.time.Instant;
import java.util.UUID;

public record IngredientResponse(

        UUID id,
        String title,
        Instant updatedAt,
        Instant createdAt
) { }
