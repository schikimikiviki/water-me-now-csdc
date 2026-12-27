package com.plants.backend.service;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.LoginUserDto;
import com.plants.backend.data.dtos.RegisterUserDto;
import com.plants.backend.data.dtos.RegisteredUserDTO;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.sql.Date;
import java.time.LocalDate;
import java.util.Locale;

@Service
public class AuthenticationService {
    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final AuthenticationManager authenticationManager;

    public AuthenticationService(
            UserRepository userRepository,
            AuthenticationManager authenticationManager,
            PasswordEncoder passwordEncoder
    ) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public RegisteredUserDTO signup(RegisterUserDto input) {
        String email = normalizeEmail(input.getEmail());

        if (userRepository.existsByEmail(email)) {
            throw new CustomException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        User user = new User()
                .setFullName(input.getFullName())
                .setEmail(email)
                .setPassword(passwordEncoder.encode(input.getPassword()));

        User savedUser = userRepository.save(user);
        RegisteredUserDTO registeredUserDTO = DTOMapper.toRegisteredUserDTO(savedUser);
        if (registeredUserDTO.getCreatedAt() == null) {
            registeredUserDTO.setCreatedAt(Date.valueOf(LocalDate.now()));
        }
        return registeredUserDTO;
    }

    public User authenticate(LoginUserDto input) {
        String email = normalizeEmail(input.getEmail());
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            email,
                            input.getPassword()
                    )
            );
        } catch (AuthenticationException exception) {
            throw new CustomException(ErrorCode.INVALID_CREDENTIALS);
        }

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_CREDENTIALS));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
