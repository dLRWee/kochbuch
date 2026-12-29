package io.dlrwee.kochbuch.auth.service;

import io.dlrwee.kochbuch.auth.dto.LoginRequest;
import io.dlrwee.kochbuch.auth.dto.RegisterRequest;
import io.dlrwee.kochbuch.user.dto.UserResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public interface AuthService {

    UserResponse register(RegisterRequest request);
    UserResponse login(LoginRequest request, HttpServletRequest httpRequest, HttpServletResponse httpResponse);
    UserResponse getCurrentUser();
    void logout(HttpServletRequest httpRequest);
}
