package io.dlrwee.kochbuch.auth.service.impl;

import io.dlrwee.kochbuch.auth.dto.LoginRequest;
import io.dlrwee.kochbuch.auth.dto.RegisterRequest;
import io.dlrwee.kochbuch.auth.exception.InvalidCredentialsException;
import io.dlrwee.kochbuch.auth.exception.UserAlreadyExistsException;
import io.dlrwee.kochbuch.auth.service.AuthService;
import io.dlrwee.kochbuch.security.CurrentUserService;
import io.dlrwee.kochbuch.security.UserPrincipal;
import io.dlrwee.kochbuch.user.dto.UserResponse;
import io.dlrwee.kochbuch.user.entity.User;
import io.dlrwee.kochbuch.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final CurrentUserService currentUserService;

    @Override
    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.username())) {
            throw new UserAlreadyExistsException(request.username());
        }

        User user = new User(request.username(), passwordEncoder.encode(request.password()));
        User saved = userRepository.saveAndFlush(user);
        return new UserResponse(saved.getId(), saved.getUsername());
    }

    @Override
    public UserResponse login(
            LoginRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.username(), request.password())
            );
        } catch (AuthenticationException ex) {
            throw new InvalidCredentialsException(ex);
        }

        HttpSession existingSession = httpRequest.getSession(false);
        if (existingSession != null) {
            existingSession.invalidate();
        }

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return new UserResponse(principal.getId(), principal.getUsername());
    }

    @Override
    public UserResponse getCurrentUser() {
        UserPrincipal principal = currentUserService.getCurrentUser();
        return new UserResponse(principal.getId(), principal.getUsername());
    }

    @Override
    public void logout(HttpServletRequest httpRequest) {
        SecurityContextHolder.clearContext();
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
}
