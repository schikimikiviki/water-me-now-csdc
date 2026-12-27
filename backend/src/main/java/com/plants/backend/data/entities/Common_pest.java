package com.plants.backend.data.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.List;
import java.util.Optional;

@Entity
@Table(name = "common_pests")
public class Common_pest {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;
    @ManyToOne
    @JsonIgnore
    private User user;
    private String name;
    private String imageFile;
    private String todo;
    @ManyToMany

    @JoinTable(
            name = "plant_pests",
            joinColumns = @JoinColumn(name = "pest_id"),
            inverseJoinColumns = @JoinColumn(name = "plant_id")
    )
    @JsonIgnore

    private List<Plant> plantList;

    public Common_pest() {
    }


    public Common_pest(Long id, User user, String name, String imageFile, String todo, List<Plant> plantList) {
        super();
        this.id = id;
        this.user = user;
        this.name = name;
        this.imageFile = imageFile;
        this.todo = todo;
        this.plantList = plantList;
    }

    public User getUser() {
        return user;
    }

    public void setUser(Optional<User> user) {
        if (user.isPresent()) {
            this.user = user.get();
        }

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

    public List<Plant> getPlantList() {
        return plantList;
    }

    public void setPlantList(List<Plant> plantList) {
        this.plantList = plantList;
    }
}