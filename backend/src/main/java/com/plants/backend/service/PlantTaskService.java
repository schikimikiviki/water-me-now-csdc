package com.plants.backend.service;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.PlantTaskDTO;
import com.plants.backend.data.entities.Plant;
import com.plants.backend.data.entities.PlantTask;
import com.plants.backend.data.entities.Task;
import com.plants.backend.data.entities.User;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.repository.PlantRepository;
import com.plants.backend.repository.PlantTaskRepository;
import com.plants.backend.repository.TaskRepository;
import com.plants.backend.security.CurrentUser;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PlantTaskService {

    private final PlantTaskRepository plantTaskRepository;
    private final TaskRepository taskRepository;
    private final PlantRepository plantRepository;
    private final CurrentUser currentUser;

    public PlantTaskService(PlantTaskRepository plantTaskRepository, TaskRepository taskRepository,
                            PlantRepository plantRepository, CurrentUser currentUser) {
        this.plantTaskRepository = plantTaskRepository;
        this.taskRepository = taskRepository;
        this.plantRepository = plantRepository;
        this.currentUser = currentUser;
    }

    public List<PlantTaskDTO> findAll() {
        return currentUser.find()
                .map(user -> plantTaskRepository.findAllByOwnerId(user.getId()).stream()
                        .map(DTOMapper::toPlantTaskDTO)
                        .collect(Collectors.toList()))
                .orElseGet(List::of);
    }

    public PlantTask save(PlantTask plantTask) {
        User owner = currentUser.get();
        Integer ownerId = owner.getId();

        if (plantTask.getUser() != null && !ownerId.equals(plantTask.getUser().getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        plantTask.setUser(owner);
        PlantService.requireOwned(plantTask.getPlant() != null ? plantTask.getPlant().getUser() : owner, ownerId);
        PlantService.requireOwned(plantTask.getTask() != null ? plantTask.getTask().getUser() : owner, ownerId);

        return plantTaskRepository.save(plantTask);
    }

    public Optional<PlantTask> findPlantTaskById(Long id) {
        return plantTaskRepository.findByIdAndOwnerId(id, currentUser.getId());
    }

    public PlantTask requirePlantTaskById(Long id) {
        return findPlantTaskById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.PLANT_TASK_NOT_FOUND));
    }

    public Optional<Task> findTaskForPlantTask(Long id) {
        return taskRepository.findByIdAndUserId(id, currentUser.getId());
    }

    public Optional<Plant> findPlantForPlantTask(Long id) {
        return plantRepository.findByIdAndUserId(id, currentUser.getId());
    }

    public void deletePlantTaskById(Long id) {
        plantTaskRepository.delete(requirePlantTaskById(id));
    }
}
