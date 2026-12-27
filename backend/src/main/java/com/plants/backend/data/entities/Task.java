package com.plants.backend.data.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.plants.backend.data.enums.Repetition;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    @ManyToOne
    @JsonIgnore
    private User user;

    private String name;
    private String imageFile;
    private String todo;
    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PlantTask> plantTasks = new ArrayList<>();

    private Boolean isRepeated;
    private Repetition repetition;

    private LocalDate date;

    public Task() {
    }

    public Task(Long id, User user, String name, String imageFile, String todo, List<PlantTask> plantTasks, LocalDate date, Boolean isRepeated, Repetition repetition) {
        super();
        this.id = id;
        this.user = user;
        this.name = name;
        this.imageFile = imageFile;
        this.todo = todo;
        this.plantTasks = plantTasks;
        this.date = date;
        this.repetition = repetition;
        this.isRepeated = isRepeated;
    }

    public User getUser() {
        return user;
    }

    public void setUser(Optional<User> user) {
        if (user.isPresent()) {
            this.user = user.get();
        }

    }

    public Boolean getRepeated() {
        return isRepeated;
    }

    public void setRepeated(Boolean repeated) {
        isRepeated = repeated;
    }

    public Boolean getIsRepeated() {
        return isRepeated;
    }

    public void setIsRepeated(Boolean isRepeated) {
        this.isRepeated = isRepeated;
    }

    public Repetition getRepetition() {
        return repetition;
    }

    public void setRepetition(Repetition repetition) {
        this.repetition = repetition;
    }

    public void addPlantTask(PlantTask plantTask) {
        plantTasks.add(plantTask);
        plantTask.setTask(this);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getImageFile() {
        return imageFile;
    }

    public void setImageFile(String imageFile) {
        this.imageFile = imageFile;
    }

    public String getTodo() {
        return todo;
    }

    public void setTodo(String todo) {
        this.todo = todo;
    }

    public List<PlantTask> getPlantTasks() {
        return plantTasks;
    }

    public void setPlantTasks(List<PlantTask> plantTasks) {
        this.plantTasks = plantTasks;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

}