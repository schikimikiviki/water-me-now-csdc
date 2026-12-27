package com.plants.backend.service;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.PlantTaskDTO;
import com.plants.backend.data.dtos.TaskDTO;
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

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final PlantRepository plantRepository;
    private final PlantTaskRepository plantTaskRepository;
    private final CurrentUser currentUser;

    public TaskService(TaskRepository taskRepository, PlantRepository plantRepository,
                       PlantTaskRepository plantTaskRepository, CurrentUser currentUser) {
        this.taskRepository = taskRepository;
        this.plantRepository = plantRepository;
        this.plantTaskRepository = plantTaskRepository;
        this.currentUser = currentUser;
    }

    public List<TaskDTO> findAll() {
        return currentUser.find()
                .map(user -> taskRepository.findByUserId(user.getId()).stream()
                        .map(DTOMapper::toTaskDTO)
                        .collect(Collectors.toList()))
                .orElseGet(List::of);
    }

    public Task save(Task task) {
        User owner = currentUser.get();
        Integer ownerId = owner.getId();

        if (task.getUser() != null && !ownerId.equals(task.getUser().getId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        task.setUser(Optional.of(owner));

        if (task.getPlantTasks() != null) {
            for (PlantTask plantTask : task.getPlantTasks()) {
                plantTask.setUser(owner);
                PlantService.requireOwned(plantTask.getPlant() != null ? plantTask.getPlant().getUser() : owner, ownerId);
                requireOwned(plantTask.getTask() != null ? plantTask.getTask().getUser() : owner, ownerId);
            }
        }

        return taskRepository.save(task);
    }

    public Optional<Task> findTaskById(Long id) {
        return taskRepository.findByIdAndUserId(id, currentUser.getId());
    }

    public List<PlantTask> findPlantTasksByIds(List<Long> ids) {
        return plantTaskRepository.findAllByIdAndOwnerId(ids, currentUser.getId());
    }

    public Task requireTaskById(Long id) {
        return findTaskById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.TASK_NOT_FOUND));
    }

    public void deleteTaskById(Long id) {
        taskRepository.delete(requireTaskById(id));
    }

    public List<Task> findTasksForToday() {
        LocalDate today = LocalDate.now();
        return taskRepository.findByUserId(currentUser.getId()).stream()
                .filter(task -> task.getDate() != null &&
                        task.getDate().getMonth() == today.getMonth() &&
                        task.getDate().getDayOfMonth() == today.getDayOfMonth())
                .toList();
    }

    public Task updateTask(Long taskId, TaskDTO taskDTO) {
        Task task = requireTaskById(taskId);
        Integer ownerId = currentUser.getId();

        if (taskDTO.getName() != null) task.setName(taskDTO.getName());
        if (taskDTO.getTodo() != null) task.setTodo(taskDTO.getTodo());
        if (taskDTO.getDate() != null) task.setDate(taskDTO.getDate());

        if (taskDTO.getPlantTasks() != null) {
            task.getPlantTasks().clear();

            for (PlantTaskDTO ptDto : taskDTO.getPlantTasks()) {
                if (ptDto.getPlantId() == null) {
                    throw new CustomException(ErrorCode.INVALID_INPUT);
                }

                Plant plant = plantRepository.findByIdAndUserId(ptDto.getPlantId(), ownerId)
                        .orElseThrow(() -> new CustomException(ErrorCode.FORBIDDEN));

                PlantTask plantTask = new PlantTask();
                plantTask.setUser(currentUser.get());
                plantTask.setPlant(plant);
                plantTask.setTodo(ptDto.getTodo());
                task.addPlantTask(plantTask);
            }
        }

        return taskRepository.save(task);
    }

    private void requireOwned(User owner, Integer ownerId) {
        PlantService.requireOwned(owner, ownerId);
    }
}
