package com.plants.backend.data.exceptions;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.Instant;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        String code,
        String message,
        int status,
        Instant timestamp,
        Map<String, String> fieldErrors
) {

    public ErrorResponse(ErrorCode errorCode, String message) {
        this(errorCode.name(), message, errorCode.getStatus().value(), Instant.now(), null);
    }

    public ErrorResponse(ErrorCode errorCode, String message, Map<String, String> fieldErrors) {
        this(errorCode.name(), message, errorCode.getStatus().value(), Instant.now(), fieldErrors);
    }
}
