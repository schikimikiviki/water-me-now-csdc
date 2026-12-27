package com.plants.backend.data.dtos;

public class LogoutUserDTO {

    private String email;
    
    public LogoutUserDTO() {
    }

    public LogoutUserDTO(String email) {
        this.email = email;

    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }


}
