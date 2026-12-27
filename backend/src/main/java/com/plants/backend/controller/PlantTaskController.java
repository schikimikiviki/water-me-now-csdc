package com.plants.backend.controller;

import com.plants.backend.data.dtos.DTOMapper;
import com.plants.backend.data.dtos.PlantTaskDTO;
import com.plants.backend.data.entities.Plant;
import com.plants.backend.data.entities.PlantTask;
import com.plants.backend.data.entities.Task;
import com.plants.backend.data.exceptions.CustomException;
import com.plants.backend.data.exceptions.ErrorCode;
import com.plants.backend.service.PlantTaskService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/plant-tasks")
public class PlantTaskController {

    private final PlantTaskService plantTaskService;

    public PlantTaskController(PlantTaskService plantTaskService) {
        this.plantTaskService = plantTaskService;
    }

    @GetMapping("/all")
    public List<PlantTaskDTO> getAllPlantTasks() {
        return plantTaskService.findAll();
    }

    @GetMapping("/id/{Id}")
    public Optional<PlantTaskDTO> getPlantTaskById(@PathVariable Long Id) {
        return plantTaskService.findPlantTaskById(Id).map(DTOMapper::toPlantTaskDTO);
    }

    @PostMapping("/add")
    public ResponseEntity<?> addPlantTask(@RequestBody Map<String, Object> requestBody) {
        Long taskId = Long.valueOf(requestBody.get("task").toString());
        Long plantId = Long.valueOf(requestBody.get("plant").toString());
        String todo = requestBody.get("todo").toString();

        Task task = plantTaskService.findTaskForPlantTask(taskId)
                .orElseThrow(() -> new CustomException(ErrorCode.TASK_NOT_FOUND));
        Plant plant = plantTaskService.findPlantForPlantTask(plantId)
                .orElseThrow(() -> new CustomException(ErrorCode.PLANT_NOT_FOUND));

        PlantTask plantTask = plantTaskService.save(new PlantTask(plant, task, todo));

        return ResponseEntity.ok(Map.of("success", true, "plantTask", DTOMapper.toPlantTaskDTO(plantTask)));
    }

    @PatchMapping("/{taskId}")
    public ResponseEntity<PlantTaskDTO> editTask(@PathVariable Long taskId, @RequestBody Map<String, Object> updates) {
        PlantTask foundPlantTask = plantTaskService.requirePlantTaskById(taskId);

        for (Map.Entry<String, Object> entry : updates.entrySet()) {
            switch (entry.getKey()) {
                case "todo" -> foundPlantTask.setTodo((String) entry.getValue());
                case "plant" -> foundPlantTask.setPlant(plantTaskService
                        .findPlantForPlantTask(Long.valueOf(entry.getValue().toString()))
                        .orElseThrow(() -> new CustomException(ErrorCode.PLANT_NOT_FOUND)));
                case "task" -> foundPlantTask.setTask(plantTaskService
                        .findTaskForPlantTask(Long.valueOf(entry.getValue().toString()))
                        .orElseThrow(() -> new CustomException(ErrorCode.TASK_NOT_FOUND)));
                default -> throw new CustomException(ErrorCode.INVALID_INPUT);
            }
        }

        return ResponseEntity.ok(DTOMapper.toPlantTaskDTO(plantTaskService.save(foundPlantTask)));
    }

    @DeleteMapping("/{plantTaskId}")
    public ResponseEntity<?> deletePlantTask(@PathVariable Long plantTaskId) {
        plantTaskService.deletePlantTaskById(plantTaskId);
        return ResponseEntity.ok(Map.of("success", true, "message", "Plant Task deleted successfully"));
    }
}
