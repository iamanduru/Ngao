package com.ngao.dto.request;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

public record RegisterRequest(

        @NotBlank(message = "Name is required.")
        @Size(
                min = 2,
                max = 60,
                message = "Name must be between 2 and 60 characters."
        )
        String name,

        @NotBlank(message = "Email is required.")
        @Email(message = "Enter a valid email address.")
        @Size(
                max = 150,
                message = "Email cannot exceed 150 characters."
        )
        String email,

        @NotBlank(message = "Password is required.")
        @Size(
                min = 15,
                max = 72,
                message = "Password must be between 15 and 72 characters."
        )
        String password

) {

    // Normalize name and email

    public RegisterRequest {

        if (name != null) {
            name = name.strip();
        }

        if (email != null) {
            email = email.strip()
                    .toLowerCase(Locale.ROOT);
        }
    }


    // Enforce BCrypt password byte limit

    @AssertTrue(
            message = "Password cannot exceed 72 UTF-8 bytes."
    )
    public boolean isPasswordByteLengthValid() {

        return password == null
                || password.getBytes(
                        StandardCharsets.UTF_8
                ).length <= 72;
    }


    // Prevent accidental password exposure in logs

    @Override
    public String toString() {
        return "RegisterRequest[redacted]";
    }
}