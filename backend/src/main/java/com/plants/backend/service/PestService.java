package com.plants.backend.service;

import com.plants.backend.data.dtos.CommonPestDTO;
import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.entities.Common_pest;
import com.plants.backend.data.entities.Plant;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.PestRepository;
import com.plants.backend.repository.PlantRepository;
import com.plants.backend.security.CurrentUser;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PestService {

    private final PestRepository pestRepository;
    private final PlantRepository plantRepository;
    private final CurrentUser currentUser;

    public PestService(PestRepository pestRepository, PlantRepository plantRepository, CurrentUser currentUser) {
        this.pestRepository = pestRepository;
        this.plantRepository = plantRepository;
        this.currentUser = currentUser;
    }

    public List<CommonPestDTO> findAll() {
        return currentUser.find()
                .map(user -> pestRepository.findByUserId(user.getId()).stream()
                        .map(DTOMapper::toCommonPestDTO)
                        .collect(Collectors.toList()))
                .orElseGet(List::of);
    }

    public Common_pest save(Common_pest commonPest) {
        User owner = currentUser.get();
        Integer ownerId = owner.getId();

        if (commonPest.getUser() != null && !ownerId.equals(commonPest.getUser().getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        commonPest.setUser(Optional.of(owner));

        if (commonPest.getPlantList() != null) {
            for (Plant plant : commonPest.getPlantList()) {
                PlantService.requireOwned(plant.getUser(), ownerId);
            }
        }

        return pestRepository.save(commonPest);
    }

    public Optional<Common_pest> findPestById(Long id) {
        return pestRepository.findByIdAndUserId(id, currentUser.getId());
    }

    public Common_pest requirePestById(Long id) {
        return findPestById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.PEST_NOT_FOUND));
    }

    public void deletePestById(Long id) {
        pestRepository.delete(requirePestById(id));
    }

    public List<Plant> findPlantsByIds(List<Long> plantIds) {
        return plantRepository.findAllByIdAndUserId(plantIds, currentUser.getId());
    }
}
