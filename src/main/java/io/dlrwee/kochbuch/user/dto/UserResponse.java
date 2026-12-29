package io.dlrwee.kochbuch.user.dto;

import java.util.UUID;

public record UserResponse(
        UUID id,
        String username
) { }
