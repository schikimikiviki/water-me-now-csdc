package com.plants.backend.controller;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.RegisteredUserDTO;
import com.plants.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/all")
    public List<RegisteredUserDTO> getAllUsers() {
        return userService.findAll();
    }

    @GetMapping("/me")
    public RegisteredUserDTO getCurrentUser() {
        return DTOMapper.toRegisteredUserDTO(userService.getCurrentUser());
    }

    @GetMapping("/id/{Id}")
    public Optional<RegisteredUserDTO> getUserById(@PathVariable Integer Id) {
        return userService.findUserById(Id.longValue());
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer userId) {
        userService.deleteUserById(userId.longValue());
        return ResponseEntity.ok(Map.of("success", true, "message", "User deleted successfully"));
    }
}
