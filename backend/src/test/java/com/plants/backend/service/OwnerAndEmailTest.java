package com.plants.backend.service;

import com.plants.backend.data.dtos.LoginUserDto;
import com.plants.backend.data.dtos.RegisterUserDto;
import com.plants.backend.data.entities.Common_pest;
import com.plants.backend.data.entities.Plant;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.PestRepository;
import com.plants.backend.repository.PlantRepository;
import com.plants.backend.repository.UserRepository;
import com.plants.backend.security.CurrentUser;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OwnerAndEmailTest {

    @Mock
    private PlantRepository plantRepository;
    @Mock
    private PestRepository pestRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CurrentUser currentUser;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void plantQueriesAreOwnerScoped() {
        User owner = new User().setEmail("owner@example.com");
        owner.setId(1);
        when(currentUser.getId()).thenReturn(1);
        when(currentUser.find()).thenReturn(Optional.of(owner));
        when(plantRepository.findByUserId(1)).thenReturn(List.of());

        PlantService service = new PlantService(plantRepository, pestRepository, currentUser);
        assertTrue(service.findAll().isEmpty());
        verify(plantRepository).findByUserId(1);

        when(plantRepository.findByIdAndUserId(5L, 1)).thenReturn(Optional.empty());
        assertThrows(CustomException.class, () -> service.requirePlantById(5L));
        verify(plantRepository).findByIdAndUserId(5L, 1);
    }

    @Test
    void plantSaveRejectsForeignCompanion() {
        User owner = new User().setEmail("owner@example.com");
        owner.setId(1);
        User stranger = new User().setEmail("other@example.com");
        stranger.setId(2);
        when(currentUser.get()).thenReturn(owner);

        Plant companion = new Plant();
        companion.setUser(Optional.of(stranger));
        Plant plant = new Plant();
        plant.setCompanionPlants(List.of(companion));

        PlantService service = new PlantService(plantRepository, pestRepository, currentUser);
        CustomException ex = assertThrows(CustomException.class, () -> service.save(plant));
        assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
        verify(plantRepository, never()).save(any());
    }

    @Test
    void signupNormalizesEmailAndRejectsDuplicate() {
        when(userRepository.existsByEmail("test@example.com")).thenReturn(true);
        AuthenticationService service = new AuthenticationService(userRepository, authenticationManager, passwordEncoder);

        CustomException ex = assertThrows(CustomException.class,
                () -> service.signup(new RegisterUserDto("  Test@Example.COM ", "secret", "Test User")));
        assertEquals(ErrorCode.EMAIL_ALREADY_EXISTS, ex.getErrorCode());
        verify(userRepository).existsByEmail("test@example.com");
    }

    @Test
    void authenticateNormalizesEmailAndMapsBadCredentials() {
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad"));
        AuthenticationService service = new AuthenticationService(userRepository, authenticationManager, passwordEncoder);

        CustomException ex = assertThrows(CustomException.class,
                () -> service.authenticate(new LoginUserDto(" Test@Example.com ", "wrong")));
        assertEquals(ErrorCode.INVALID_CREDENTIALS, ex.getErrorCode());
        verify(userRepository, never()).findByEmail(any());
    }

    @Test
    void pestQueriesAreOwnerScopedAndValidatePlantOwnership() {
        User owner = new User().setEmail("owner@example.com");
        owner.setId(1);
        User stranger = new User().setEmail("other@example.com");
        stranger.setId(2);
        when(currentUser.get()).thenReturn(owner);

        PestService service = new PestService(pestRepository, plantRepository, currentUser);
        Plant foreignPlant = new Plant();
        foreignPlant.setUser(Optional.of(stranger));
        Common_pest pest = new Common_pest();
        pest.setPlantList(List.of(foreignPlant));

        CustomException ex = assertThrows(CustomException.class, () -> service.save(pest));
        assertEquals(ErrorCode.FORBIDDEN, ex.getErrorCode());
        verify(pestRepository, never()).save(any());
    }
}
