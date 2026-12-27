package com.plants.backend.data.exceptions;

import org.springframework.http.HttpStatus;

public enum ErrorCode {

    EMAIL_ALREADY_EXISTS(HttpStatus.CONFLICT, "Email is already registered"),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Invalid email or password"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "Authentication required"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "Access denied"),
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "User not found"),
    PLANT_NOT_FOUND(HttpStatus.NOT_FOUND, "Plant not found"),
    TASK_NOT_FOUND(HttpStatus.NOT_FOUND, "Task not found"),
    PEST_NOT_FOUND(HttpStatus.NOT_FOUND, "Pest not found"),
    PLANT_TASK_NOT_FOUND(HttpStatus.NOT_FOUND, "Plant task not found"),
    INVALID_INPUT(HttpStatus.BAD_REQUEST, "Invalid input"),
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "Validation failed"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred");

    private final HttpStatus status;
    private final String defaultMessage;

    ErrorCode(HttpStatus status, String defaultMessage) {
        this.status = status;
        this.defaultMessage = defaultMessage;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getDefaultMessage() {
        return defaultMessage;
    }
}
