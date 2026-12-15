package com.ngao.config;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Value("${ngao.client-origin:http://localhost:5173}")
    private String clientOrigin;


    // SECURITY FILTER CHAIN

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http

                // Cross-origin configuration

                .cors(cors -> cors
                        .configurationSource(corsConfigurationSource())
                )


                // Cross-site request forgery protection

                .csrf(Customizer.withDefaults())


                // Disable HTTP Basic authentication

                .httpBasic(AbstractHttpConfigurer::disable)


                // Disable saved request redirects

                .requestCache(AbstractHttpConfigurer::disable)


                // Endpoint authorization

                .authorizeHttpRequests(auth -> auth

                        // Public authentication endpoints

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/auth/csrf"
                        ).permitAll()

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/register",
                                "/api/auth/login"
                        ).permitAll()

                        // OpenAPI and Swagger documentation
                        .requestMatchers(
                                HttpMethod.GET,
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/v3/api-docs",
                                "/v3/api-docs/**",
                                "/v3/api-docs.yaml"
                        ).permitAll()


                        // Authenticated account endpoints

                        .requestMatchers(
                                "/api/auth/me",
                                "/api/auth/logout"
                        ).authenticated()


                        // Reporter endpoints

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/reports"
                        ).hasRole("REPORTER")

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reports/mine"
                        ).hasRole("REPORTER")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/reports/*"
                        ).hasRole("REPORTER")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/reports/*"
                        ).hasRole("REPORTER")


                        // Analyst endpoints

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reports"
                        ).hasRole("ANALYST")

                        .requestMatchers(
                                HttpMethod.PATCH,
                                "/api/reports/*/review"
                        ).hasRole("ANALYST")


                        // Shared report access

                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/reports/*"
                        ).hasAnyRole(
                                "REPORTER",
                                "ANALYST"
                        )


                        // Deny everything not explicitly allowed

                        .anyRequest().denyAll()
                )


                // Authentication

                .formLogin(form -> form

                        .loginPage("/api/auth/login")

                        .loginProcessingUrl(
                                "/api/auth/login"
                        )

                        .usernameParameter("email")

                        .passwordParameter("password")

                        .successHandler(
                                (request, response, authentication) -> {

                                    writeJsonResponse(
                                            response,
                                            HttpServletResponse.SC_OK,
                                            """
                                            {
                                                "success": true,
                                                "message": "Login successful."
                                            }
                                            """
                                    );
                                }
                        )

                        .failureHandler(
                                (request, response, exception) -> {

                                    writeJsonResponse(
                                            response,
                                            HttpServletResponse.SC_UNAUTHORIZED,
                                            """
                                            {
                                                "success": false,
                                                "message": "Invalid email or password."
                                            }
                                            """
                                    );
                                }
                        )
                )


                // Session management

                .sessionManagement(session -> session

                        .sessionCreationPolicy(
                                SessionCreationPolicy.IF_REQUIRED
                        )

                        .sessionFixation(fixation ->
                                fixation.changeSessionId()
                        )
                )


                // Logout

                .logout(logout -> logout

                        .logoutUrl("/api/auth/logout")

                        .invalidateHttpSession(true)

                        .clearAuthentication(true)

                        .deleteCookies("NGAO_SESSION")

                        .logoutSuccessHandler(
                                (request, response, authentication) -> {

                                    writeJsonResponse(
                                            response,
                                            HttpServletResponse.SC_OK,
                                            """
                                            {
                                                "success": true,
                                                "message": "Logout successful."
                                            }
                                            """
                                    );
                                }
                        )
                )


                // Security exception handling

                .exceptionHandling(exception -> exception

                        .authenticationEntryPoint(
                                (request, response, authException) -> {

                                    writeJsonResponse(
                                            response,
                                            HttpServletResponse.SC_UNAUTHORIZED,
                                            """
                                            {
                                                "success": false,
                                                "message": "Authentication required."
                                            }
                                            """
                                    );
                                }
                        )

                        .accessDeniedHandler(
                                (request, response, accessDeniedException) -> {

                                    writeJsonResponse(
                                            response,
                                            HttpServletResponse.SC_FORBIDDEN,
                                            """
                                            {
                                                "success": false,
                                                "message": "Access denied or invalid security token."
                                            }
                                            """
                                    );
                                }
                        )
                );

        return http.build();
    }


    // CORS CONFIGURATION

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(
                List.of(clientOrigin)
        );

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(
                List.of(
                        "Content-Type",
                        "Accept",
                        "X-CSRF-TOKEN"
                )
        );

        configuration.setExposedHeaders(
                List.of("Location")
        );

        configuration.setAllowCredentials(true);

        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/api/**",
                configuration
        );

        return source;
    }


    // JSON SECURITY RESPONSE HELPER

    private void writeJsonResponse(
            HttpServletResponse response,
            int status,
            String body
    ) throws IOException {

        response.setStatus(status);

        response.setContentType("application/json");

        response.setCharacterEncoding("UTF-8");

        response.setHeader("Cache-Control", "no-store");

        response.getWriter().write(body);
    }
}