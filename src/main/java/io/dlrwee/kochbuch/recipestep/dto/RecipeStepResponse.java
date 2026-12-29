package io.dlrwee.kochbuch.recipestep.dto;

import java.time.Instant;
import java.util.UUID;

public record RecipeStepResponse(

        UUID id,
        Integer orderNumber,
        String description,
        Instant updatedAt,
        Instant createdAt
) { }
