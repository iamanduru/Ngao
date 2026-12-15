package com.ngao.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.ObjectSchema;
import io.swagger.v3.oas.models.media.StringSchema;
import io.swagger.v3.oas.models.parameters.RequestBody;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.tags.Tag;

import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
@ConditionalOnProperty(
        name = "ngao.docs.enabled",
        havingValue = "true"
)
public class OpenApiDocumentationConfig {

    private static final String CSRF_SCHEME = "csrfToken";

    @Bean
    public OpenApiCustomizer ngaoDocumentationCustomizer() {

        return openApi -> {

            if (openApi.getComponents() == null) {
                openApi.setComponents(new Components());
            }

            // CSRF protection
            openApi.getComponents().addSecuritySchemes(
                    CSRF_SCHEME,
                    new SecurityScheme()
                            .type(SecurityScheme.Type.APIKEY)
                            .in(SecurityScheme.In.HEADER)
                            .name("X-CSRF-TOKEN")
                            .description("""
                                    Obtain a token from GET /api/auth/csrf.

                                    Refresh the token after login or logout.

                                    This token does not replace authentication.
                                    """)
            );

            // Documentation groups
            openApi.setTags(List.of(
                    new Tag()
                            .name("Authentication")
                            .description("Account and session management"),

                    new Tag()
                            .name("Scam Reports")
                            .description("Reporter incident management"),

                    new Tag()
                            .name("Analyst Investigations")
                            .description("Incident review and assessment")
            ));

            // Login endpoint handled by Spring Security
            ObjectSchema loginSchema = new ObjectSchema();

            loginSchema.addProperty(
                    "email",
                    new StringSchema().format("email")
            );

            loginSchema.addProperty(
                    "password",
                    new StringSchema().format("password")
            );

            loginSchema.setRequired(
                    List.of("email", "password")
            );

            Operation login = new Operation()
                    .operationId("login")
                    .summary("Authenticate user")
                    .description("""
                            Authenticates a reporter or safety analyst.

                            A successful login establishes a browser session.
                            Obtain a fresh CSRF token after login.
                            """)
                    .requestBody(new RequestBody()
                            .required(true)
                            .content(new Content().addMediaType(
                                    "application/x-www-form-urlencoded",
                                    new MediaType().schema(loginSchema)
                            )))
                    .responses(new ApiResponses()
                            .addApiResponse("200", new ApiResponse()
                                    .description("Login successful"))
                            .addApiResponse("401", new ApiResponse()
                                    .description("Invalid credentials"))
                            .addApiResponse("403", new ApiResponse()
                                    .description("Invalid CSRF token"))
                    );

            openApi.getPaths().addPathItem(
                    "/api/auth/login",
                    new PathItem().post(login)
            );

            // Logout endpoint handled by Spring Security
            Operation logout = new Operation()
                    .operationId("logout")
                    .summary("End authenticated session")
                    .description("Invalidates the current browser session.")
                    .responses(new ApiResponses()
                            .addApiResponse("200", new ApiResponse()
                                    .description("Logout successful"))
                            .addApiResponse("403", new ApiResponse()
                                    .description("Invalid CSRF token"))
                    );

            openApi.getPaths().addPathItem(
                    "/api/auth/logout",
                    new PathItem().post(logout)
            );

            // Organize endpoints and document CSRF requirements
            openApi.getPaths().forEach((path, pathItem) -> {

                pathItem.readOperationsMap().forEach(
                        (method, operation) -> {

                            if (path.startsWith("/api/auth/")) {

                                operation.setTags(
                                        List.of("Authentication")
                                );

                            } else if (
                                    path.endsWith("/review")
                                    || (
                                        path.equals("/api/reports")
                                        && method == PathItem.HttpMethod.GET
                                    )
                            ) {

                                operation.setTags(
                                        List.of("Analyst Investigations")
                                );

                            } else if (
                                    path.startsWith("/api/reports")
                            ) {

                                operation.setTags(
                                        List.of("Scam Reports")
                                );
                            }

                            // Correct HTTP success response codes
                            if (operation.getResponses() == null) {
                                operation.setResponses(new ApiResponses());
                            }

                            ApiResponses responses = operation.getResponses();

                            boolean isCreateOperation =
                                    method == PathItem.HttpMethod.POST
                                    && (
                                        path.equals("/api/reports")
                                        || path.equals("/api/auth/register")
                                    );

                            if (isCreateOperation) {

                                ApiResponse successResponse = responses.remove("200");

                                if (successResponse == null) {
                                    successResponse = new ApiResponse();
                                }

                                successResponse.setDescription(
                                        "Resource created successfully"
                                );

                                responses.addApiResponse("201", successResponse);
                            }

                            if (method == PathItem.HttpMethod.DELETE
                                    && path.startsWith("/api/reports/")) {

                                responses.remove("200");

                                responses.addApiResponse(
                                        "204",
                                        new ApiResponse()
                                                .description("Report deleted successfully")
                                );
                            }

                            // Document report API error responses
                            if (path.startsWith("/api/reports")) {

                                responses.addApiResponse(
                                        "401",
                                        new ApiResponse()
                                                .description("Authentication required")
                                );

                                responses.addApiResponse(
                                        "403",
                                        new ApiResponse()
                                                .description("Access denied or invalid CSRF token")
                                );

                                if (path.contains("{")) {

                                    responses.addApiResponse(
                                            "404",
                                            new ApiResponse()
                                                    .description("Report not found")
                                    );
                                }

                                switch (method) {

                                    case POST, PUT, PATCH -> responses.addApiResponse(
                                            "400",
                                            new ApiResponse()
                                                    .description("Invalid request information")
                                    );

                                    default -> {
                                    }
                                }

                                switch (method) {

                                    case PUT, PATCH, DELETE -> responses.addApiResponse(
                                            "409",
                                            new ApiResponse()
                                                    .description("Operation conflicts with report status")
                                    );

                                    default -> {
                                    }
                                }
                            }

                            // Document registration errors
                            if (path.equals("/api/auth/register")) {

                                responses.addApiResponse(
                                        "400",
                                        new ApiResponse()
                                                .description("Invalid registration information")
                                );

                                responses.addApiResponse(
                                        "403",
                                        new ApiResponse()
                                                .description("Invalid CSRF token")
                                );

                                responses.addApiResponse(
                                        "409",
                                        new ApiResponse()
                                                .description("Account already exists")
                                );
                            }
                            // Require CSRF for state-changing requests
                            switch (method) {

                                case POST, PUT, PATCH, DELETE ->
                                        operation.addSecurityItem(
                                                new SecurityRequirement()
                                                        .addList(CSRF_SCHEME)
                                        );

                                default -> {
                                }
                            }

                            // CSRF is supplied by Spring, not the caller
                            if (path.equals("/api/auth/csrf")) {

                                operation.setParameters(null);

                                operation.setSummary(
                                        "Generate CSRF token"
                                );

                                operation.setDescription("""
                                        Returns the CSRF token associated
                                        with the current browser session.
                                        """);
                            }
                        }
                );
            });
        };
    }
}