package io.dlrwee.kochbuch.auth.controller;

import io.dlrwee.kochbuch.auth.dto.LoginRequest;
import io.dlrwee.kochbuch.auth.dto.RegisterRequest;
import io.dlrwee.kochbuch.auth.service.AuthService;
import io.dlrwee.kochbuch.user.dto.UserResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(path = "/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService service;

    @PostMapping(path = "/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return service.register(request);
    }

    @PostMapping(path = "/login")
    public UserResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        return service.login(request, httpRequest, httpResponse);
    }

    @GetMapping(path = "/me")
    public UserResponse getCurrentUser() {
        return service.getCurrentUser();
    }

    @PostMapping(path = "/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletRequest httpRequest) {
        service.logout(httpRequest);
    }
}
