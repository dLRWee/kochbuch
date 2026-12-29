package io.dlrwee.kochbuch.auth.dto;

import io.dlrwee.kochbuch.user.entity.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank
        @Size(min = 3, max = User.USERNAME_MAX_LENGTH)
        String username,

        @NotBlank
        @Size(min = User.PASSWORD_MIN_LENGTH, max = User.PASSWORD_MAX_LENGTH)
        String password
) {

    public RegisterRequest {
        if (username != null) {
            username = username.strip();
        }
    }
}
