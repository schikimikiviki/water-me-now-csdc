package com.plants.backend.data.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.sql.Date;

// dieser DTO ist nur der Return des /signup pfades
public class RegisteredUserDTO {

    @NotBlank
    private String email;
    @NotBlank
    private String fullName;
    @NotNull
    private Integer id;
    @NotNull
    private Date createdAt;


    public RegisteredUserDTO() {
    }

    public RegisteredUserDTO(String email, String fullName, Date createdAt, Integer id) {
        this.email = email;
        this.id = id;
        this.createdAt = createdAt;
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }


}
