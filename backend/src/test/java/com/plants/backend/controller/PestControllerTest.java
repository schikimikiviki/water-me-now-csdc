package com.plants.backend.controller;

import com.plants.backend.data.dtos.CommonPestDTO;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.GlobalExceptionHandler;
import com.plants.backend.service.PestService;
import com.plants.backend.service.PlantService;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PestControllerTest {

    @Test
    void addPestAcceptsPestDataAsPlainTextPart() throws Exception {
        PestService pestService = mock(PestService.class);
        PlantService plantService = mock(PlantService.class);

        User owner = new User().setEmail("owner@example.com").setFullName("Owner");
        owner.setId(1);
        when(plantService.findPlantsByIds(List.of(1L))).thenReturn(List.of());
        when(pestService.save(any())).thenAnswer(invocation -> {
            com.plants.backend.data.entities.Common_pest pest = invocation.getArgument(0);
            pest.setId(10L);
            return pest;
        });

        MockMvc mvc = MockMvcBuilders
                .standaloneSetup(new PestController(pestService, plantService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(owner, null, List.of()));

        MockMultipartFile image = new MockMultipartFile("imageFile", "pest.png", "image/png", new byte[]{1, 2});
        MockMultipartFile pestData = new MockMultipartFile("pestData", "", "text/plain",
                "{\"name\":\"Blattlaeus\",\"todo\":\"Abspritzen\",\"plantList\":[1]}".getBytes());

        mvc.perform(multipart("/pests/add").file(image).file(pestData))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.pest.name").value("Blattlaeus"))
                .andExpect(jsonPath("$.pest.id").value(10));

        verify(pestService).save(any());
        SecurityContextHolder.clearContext();
    }

    @Test
    void addPestRejectsInvalidJsonWithBadRequest() throws Exception {
        PestService pestService = mock(PestService.class);
        PlantService plantService = mock(PlantService.class);

        MockMvc mvc = MockMvcBuilders
                .standaloneSetup(new PestController(pestService, plantService))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();

        MockMultipartFile image = new MockMultipartFile("imageFile", "pest.png", "image/png", new byte[]{1, 2});
        MockMultipartFile pestData = new MockMultipartFile("pestData", "", "text/plain", "{invalid".getBytes());

        mvc.perform(multipart("/pests/add").file(image).file(pestData))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        verify(pestService, never()).save(any());
    }
}
