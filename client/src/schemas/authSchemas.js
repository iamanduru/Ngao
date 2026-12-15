import { z } from "zod";


// Shared email validation

const emailSchema = z
    .string()
    .trim()
    .toLowerCase()
    .max(
        150,
        "Email cannot exceed 150 characters."
    )
    .email(
        "Enter a valid email address."
    );


// Registration password validation
// Matches Spring Boot RegisterRequest rules

const registrationPasswordSchema = z
    .string()
    .min(
        15,
        "Password must contain at least 15 characters."
    )
    .max(
        72,
        "Password cannot exceed 72 characters."
    )
    .refine(
        (password) => password.trim().length > 0,
        {
            message: "Password cannot be blank."
        }
    )
    .refine(
        (password) =>
            new TextEncoder().encode(password).length <= 72,
        {
            message: "Password cannot exceed 72 UTF-8 bytes."
        }
    );


/* =========================================
   REPORTER REGISTRATION
========================================= */

export const registerSchema = z
    .object({

        name: z
            .string()
            .trim()
            .min(
                2,
                "Please enter at least 2 characters for your name."
            )
            .max(
                60,
                "Name cannot exceed 60 characters."
            ),

        email: emailSchema,

        password: registrationPasswordSchema,

        confirmPassword: z
            .string()
            .min(
                1,
                "Please confirm your password."
            ),

        agreement: z.boolean().refine(
            (value) => value === true,
            {
                message:
                    "Please confirm that you understand Ngao is currently a prototype."
            }
        )

    })
    .refine(
        (data) => data.password === data.confirmPassword,
        {
            message: "Passwords do not match.",
            path: ["confirmPassword"]
        }
    );


/* =========================================
   REPORTER AND ANALYST LOGIN
========================================= */

export const loginSchema = z.object({

    email: emailSchema,

    password: z
        .string()
        .min(
            1,
            "Enter your password."
        )

});