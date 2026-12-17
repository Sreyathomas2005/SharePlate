
package com.shareplate.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.shareplate.backend.config.JwtService;
import com.shareplate.backend.dto.AuthResponse;
import com.shareplate.backend.dto.LoginRequest;
import com.shareplate.backend.dto.RegisterRequest;
import com.shareplate.backend.model.User;
import com.shareplate.backend.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Email already registered"
            );
        }

        String role = request.getRole().trim().toUpperCase();

        if (!role.equals("DONOR") &&
            !role.equals("NGO") &&
            !role.equals("VOLUNTEER")) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid registration role"
            );
        }

        User user = new User();

        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setCity(request.getCity());
        user.setActive(true);

        if (role.equals("NGO")) {
            user.setApprovalStatus("PENDING");
        } else {
            user.setApprovalStatus("APPROVED");
        }

        User savedUser = userRepository.save(user);

        String token = null;

        if (!role.equals("NGO")) {
            token = jwtService.generateToken(
                savedUser.getEmail(), savedUser.getRole()
            );
        }

        return new AuthResponse(
            token,
            savedUser.getId(),
            savedUser.getName(),
            savedUser.getEmail(),
            savedUser.getRole(),
            savedUser.getApprovalStatus(),
            savedUser.isActive()
        );
    }

    public AuthResponse login(LoginRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
            ));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
            );
        }

        if (!user.isActive()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Your account has been blocked. Contact the administrator."
            );
        }

        if (user.getRole().equals("NGO") &&
            !user.getApprovalStatus().equals("APPROVED")) {

            String message = user.getApprovalStatus().equals("REJECTED")
                ? "Your NGO registration was rejected. Contact the administrator."
                : "Your NGO account is awaiting administrator approval.";

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN, message
            );
        }

        String token = jwtService.generateToken(
            user.getEmail(), user.getRole()
        );

        return new AuthResponse(
            token,
            user.getId(),
            user.getName(),
            user.getEmail(),
            user.getRole(),
            user.getApprovalStatus(),
            user.isActive()
        );
    }
}
