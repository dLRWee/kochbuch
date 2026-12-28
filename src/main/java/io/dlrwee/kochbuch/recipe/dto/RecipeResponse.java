package io.dlrwee.kochbuch.recipe.dto;

import java.time.Instant;
import java.util.UUID;

public record RecipeResponse(

        UUID id,
        String title,
        Instant updatedAt,
        Instant createdAt
) { }
