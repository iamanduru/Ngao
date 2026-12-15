package com.ngao.dto.request;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertEquals;

class RegisterRequestTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {

        validatorFactory =
                Validation.buildDefaultValidatorFactory();

        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDown() {

        validatorFactory.close();
    }

    // Test 1: Accept valid registration

    @Test
    void shouldAcceptValidRegistration() {

        RegisterRequest request = new RegisterRequest(
                "Test Reporter",
                "reporter@example.com",
                "ExampleTestPassword123!"
        );

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }

    // Test 2: Reject invalid email

    @Test
    void shouldRejectInvalidEmail() {

        RegisterRequest request = new RegisterRequest(
                "Test Reporter",
                "invalid-email",
                "ExampleTestPassword123!"
        );

        assertTrue(
                validator.validate(request)
                        .stream()
                        .anyMatch(violation ->
                                violation.getPropertyPath()
                                        .toString()
                                        .equals("email"))
        );
    }

    // Test 3: Reject short password

    @Test
    void shouldRejectShortPassword() {

        RegisterRequest request = new RegisterRequest(
                "Test Reporter",
                "reporter@example.com",
                "Short123"
        );

        assertTrue(
                validator.validate(request)
                        .stream()
                        .anyMatch(violation ->
                                violation.getPropertyPath()
                                        .toString()
                                        .equals("password"))
        );
    }

    // Test 4: Reject blank name

    @Test
    void shouldRejectBlankName() {

        RegisterRequest request = new RegisterRequest(
                " ",
                "reporter@example.com",
                "ExampleTestPassword123!"
        );

        assertTrue(
                validator.validate(request)
                        .stream()
                        .anyMatch(violation ->
                                violation.getPropertyPath()
                                        .toString()
                                        .equals("name"))
        );
    }

    // Test 5: Reject passwords exceeding BCrypt byte limit

    @Test
    void shouldRejectPasswordExceedingByteLimit() {

        RegisterRequest request = new RegisterRequest(
                "Test Reporter",
                "reporter@example.com",
                "é".repeat(40)
        );

        assertFalse(
                validator.validate(request).isEmpty()
        );
    }

    // Test 6: Normalize registration details

    @Test
    void shouldNormalizeNameAndEmail() {

        RegisterRequest request = new RegisterRequest(
                "  Test Reporter  ",
                "  REPORTER@EXAMPLE.COM  ",
                "ExampleTestPassword123!"
        );

        assertEquals("Test Reporter", request.name());

        assertEquals(
                "reporter@example.com",
                request.email()
        );
    }
}