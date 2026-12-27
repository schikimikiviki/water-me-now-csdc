package com.plants.backend.service;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.PlantDTO;
import com.plants.backend.data.entities.Common_pest;
import com.plants.backend.data.entities.Plant;
import com.plants.backend.data.entities.PlantTask;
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
public class PlantService {

    private final PlantRepository plantRepository;
    private final PestRepository pestRepository;
    private final CurrentUser currentUser;

    public PlantService(PlantRepository plantRepository, PestRepository pestRepository, CurrentUser currentUser) {
        this.plantRepository = plantRepository;
        this.pestRepository = pestRepository;
        this.currentUser = currentUser;
    }

    public List<PlantDTO> findAll() {
        return currentUser.find()
                .map(user -> plantRepository.findByUserId(user.getId()).stream()
                        .map(DTOMapper::toPlantDTO)
                        .collect(Collectors.toList()))
                .orElseGet(List::of);
    }

    public Plant save(Plant plant) {
        User owner = currentUser.get();
        Integer ownerId = owner.getId();

        if (plant.getUser() != null && !ownerId.equals(plant.getUser().getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        plant.setUser(Optional.of(owner));

        if (plant.getCompanionPlants() != null) {
            for (Plant companion : plant.getCompanionPlants()) {
                requireOwned(companion.getUser(), ownerId);
            }
        }
        if (plant.getCommonPests() != null) {
            for (Common_pest pest : plant.getCommonPests()) {
                requireOwned(pest.getUser(), ownerId);
            }
        }
        if (plant.getPlantTasks() != null) {
            for (PlantTask plantTask : plant.getPlantTasks()) {
                plantTask.setUser(owner);
                requireOwned(plantTask.getPlant() != null ? plantTask.getPlant().getUser() : owner, ownerId);
                requireOwned(plantTask.getTask() != null ? plantTask.getTask().getUser() : owner, ownerId);
            }
        }

        return plantRepository.save(plant);
    }

    public Optional<Plant> findPlantById(Long id) {
        return plantRepository.findByIdAndUserId(id, currentUser.getId());
    }

    public Plant requirePlantById(Long id) {
        return findPlantById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.PLANT_NOT_FOUND));
    }

    public void deletePlantById(Long id) {
        Integer ownerId = currentUser.getId();
        Plant plant = requirePlantById(id);

        List<Plant> allPlants = plantRepository.findByUserId(ownerId);
        for (Plant p : allPlants) {
            if (p.getCompanionPlants() != null) {
                p.getCompanionPlants().removeIf(companion -> companion.getId().equals(id));
            }
        }
        plantRepository.saveAll(allPlants);

        plant.getCompanionPlants().clear();
        plantRepository.save(plant);

        plantRepository.delete(plant);
    }

    public List<Plant> findPlantsByIds(List<Long> plantIds) {
        return plantRepository.findAllByIdAndUserId(plantIds, currentUser.getId());
    }

    public List<Common_pest> findPestsByIds(List<Long> pestIds) {
        return pestRepository.findAllByIdAndUserId(pestIds, currentUser.getId());
    }

    public static void requireOwned(User owner, Integer ownerId) {
        if (owner == null || !ownerId.equals(owner.getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
    }
}
