package io.dlrwee.kochbuch.recipetag.dto;

import java.time.Instant;
import java.util.UUID;

public record RecipeTagResponse(

        UUID id,
        String title,
        Instant updatedAt,
        Instant createdAt
) { }
