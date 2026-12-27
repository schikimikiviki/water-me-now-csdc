package com.plants.backend.service;


import com.plants.backend.data.dtos.LoginUserDto;
import com.plants.backend.data.dtos.RegisterUserDto;
import com.plants.backend.data.dtos.RegisteredUserDTO;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.UserRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.sql.Date;
import java.time.LocalDate;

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

    // register endpoint
    public RegisteredUserDTO signup(RegisterUserDto input) {

        // zuerst prüfen ob so ein User schon existiert -> wenn nicht Fehler
        if (userRepository.existsByEmail(input.getEmail())) {
            throw new CustomException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }

        RegisteredUserDTO registeredUserDTO = new RegisteredUserDTO();
        LocalDate now = LocalDate.now();
        registeredUserDTO.setCreatedAt(Date.valueOf(now));
        registeredUserDTO.setFullName(input.getFullName());
        registeredUserDTO.setEmail(input.getEmail());

        User user = new User()
                .setFullName(input.getFullName())
                .setEmail(input.getEmail())
                .setPassword(passwordEncoder.encode(input.getPassword()));

        User savedUser = userRepository.save(user);
        // zuerst normal speichern, dann ID setzen
        registeredUserDTO.setId(savedUser.getId());
        if (savedUser.getCreatedAt() != null) {
            registeredUserDTO.setCreatedAt(savedUser.getCreatedAt());
        }
        return registeredUserDTO;
    }


    public User authenticate(LoginUserDto input) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        input.getEmail(),
                        input.getPassword()
                )
        );

        return userRepository.findByEmail(input.getEmail())
                .orElseThrow();
    }
}