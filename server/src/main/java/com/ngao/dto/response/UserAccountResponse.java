package com.ngao.dto.response;

import com.ngao.enums.UserRole;

import java.time.LocalDateTime;
import java.util.UUID;

public record UserAccountResponse(

        UUID id,
        String name,
        String email,
        UserRole role,
        LocalDateTime createdAt

) {
}