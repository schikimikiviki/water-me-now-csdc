package com.plants.backend.service;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.RegisteredUserDTO;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.UserRepository;
import com.plants.backend.security.CurrentUser;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final CurrentUser currentUser;

    public UserService(UserRepository userRepository, CurrentUser currentUser) {
        this.userRepository = userRepository;
        this.currentUser = currentUser;
    }

    public User getCurrentUser() {
        return currentUser.get();
    }

    public List<RegisteredUserDTO> findAll() {
        return List.of(DTOMapper.toRegisteredUserDTO(currentUser.get()));
    }

    public User save(User user) {
        return userRepository.save(user);
    }

    public Optional<RegisteredUserDTO> findUserById(Long id) {
        User user = currentUser.get();
        if (id == null || user.getId().longValue() != id) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return Optional.of(DTOMapper.toRegisteredUserDTO(user));
    }

    public void deleteUserById(Long id) {
        User user = currentUser.get();
        if (id == null || user.getId().longValue() != id) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        userRepository.delete(user);
    }
}
