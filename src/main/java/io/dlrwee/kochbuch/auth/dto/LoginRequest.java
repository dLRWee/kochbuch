package io.dlrwee.kochbuch.auth.dto;

import io.dlrwee.kochbuch.user.entity.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(

        @NotBlank
        @Size(max = User.USERNAME_MAX_LENGTH)
        String username,

        @NotBlank
        @Size(max = User.PASSWORD_MAX_LENGTH)
        String password
) {

    public LoginRequest {
        if (username != null) {
            username = username.strip();
        }
    }
}
