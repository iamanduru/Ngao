package com.ngao.security;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import org.springframework.http.MediaType;

import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "ngao.bootstrap.analyst.enabled=false",
        "ngao.docs.enabled=false"
})
@AutoConfigureMockMvc
class ApiSecurityTest {

    @Autowired
    private MockMvc mockMvc;


    // Test 1: Public CSRF endpoint is accessible

    @Test
    void shouldGenerateCsrfToken() throws Exception {

        mockMvc.perform(
                get("/api/auth/csrf")
        )
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.headerName")
                        .value("X-CSRF-TOKEN"));
    }


    // Test 2: Reject unauthenticated access

    @Test
    void shouldRejectUnauthenticatedAccess() throws Exception {

        mockMvc.perform(
                get("/api/auth/me")
        )
                .andExpect(status().isUnauthorized());
    }


    // Test 3: Reject login without a CSRF token

    @Test
    void shouldRejectLoginWithoutCsrfToken() throws Exception {

        mockMvc.perform(
                post("/api/auth/login")
                        .contentType(
                                MediaType.APPLICATION_FORM_URLENCODED
                        )
                        .param("email", "test@example.com")
                        .param("password", "TestPassword123456")
        )
                .andExpect(status().isForbidden());
    }


    // Test 4: Reject an invalid CSRF token

    @Test
    void shouldRejectInvalidCsrfToken() throws Exception {

        mockMvc.perform(
                post("/api/auth/login")
                        .with(csrf().asHeader().useInvalidToken())
                        .contentType(
                                MediaType.APPLICATION_FORM_URLENCODED
                        )
                        .param("email", "test@example.com")
                        .param("password", "TestPassword123456")
        )
                .andExpect(status().isForbidden());
    }


    // Test 5: Reporters cannot retrieve all reports

    @Test
    void shouldPreventReporterFromAccessingAllReports()
            throws Exception {

        mockMvc.perform(
                get("/api/reports")
                        .with(
                                user("reporter@example.com")
                                        .roles("REPORTER")
                        )
        )
                .andExpect(status().isForbidden());
    }


    // Test 6: Reporters cannot perform analyst investigations

    @Test
    void shouldPreventReporterFromReviewingReports()
            throws Exception {

        mockMvc.perform(
                patch("/api/reports/{reportId}/review",
                        UUID.randomUUID())
                        .with(
                                user("reporter@example.com")
                                        .roles("REPORTER")
                        )
                        .with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "UNDER_REVIEW",
                                    "assessmentOutcome": "NOT_ASSESSED"
                                }
                                """)
        )
                .andExpect(status().isForbidden());
    }


    // Test 7: Analysts cannot submit reporter incidents

    @Test
    void shouldPreventAnalystFromCreatingReports()
            throws Exception {

        mockMvc.perform(
                post("/api/reports")
                        .with(
                                user("analyst@example.com")
                                        .roles("ANALYST")
                        )
                        .with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "title": "Suspicious email test",
                                    "description": "A fictional suspicious email received during testing.",
                                    "category": "PHISHING",
                                    "platform": "EMAIL",
                                    "impactTypes": [
                                        "NO_CONFIRMED_HARM"
                                    ]
                                }
                                """)
        )
                .andExpect(status().isForbidden());
    }


    // Test 8: Reject invalid registration information

    @Test
    void shouldRejectInvalidRegistration()
            throws Exception {

        mockMvc.perform(
                post("/api/auth/register")
                        .with(csrf().asHeader())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "name": "",
                                    "email": "invalid-email",
                                    "password": "short"
                                }
                                """)
        )
                .andExpect(status().isBadRequest());
    }
}