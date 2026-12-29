package io.dlrwee.kochbuch.recipestep.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;
import java.util.UUID;

public record ReorderRecipeStepsRequest(

        @NotEmpty
        List<@NotNull UUID> stepIds
) { }
