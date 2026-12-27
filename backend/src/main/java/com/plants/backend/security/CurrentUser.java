package com.plants.backend.security;

import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.UserRepository;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Optional;

@Component
public class CurrentUser {

    private final UserRepository userRepository;

    public CurrentUser(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Optional<User> find() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return Optional.empty();
        }

        Object principal = authentication.getPrincipal();
        String email;
        if (principal instanceof User user) {
            email = user.getEmail();
        } else if (principal instanceof String username) {
            email = username;
        } else {
            return Optional.empty();
        }
        if (email == null) {
            return Optional.empty();
        }

        return userRepository.findByEmail(email.trim().toLowerCase(Locale.ROOT));
    }

    public User get() {
        return find().orElseThrow(() -> new CustomException(ErrorCode.UNAUTHORIZED));
    }

    public Integer getId() {
        return get().getId();
    }
}
