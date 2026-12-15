package com.ngao.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;

@Configuration
@ConditionalOnProperty(
        name = "ngao.docs.enabled",
        havingValue = "true"
)
public class OpenApiConfig {

    @Bean
    public OpenAPI ngaoOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("Ngao API")
                        .version("1.0.0")
                        .description("""
                                Digital Scam Reporting & Investigation Platform

                                Ngao provides a secure environment for reporting,
                                managing and investigating suspected digital scams
                                and phishing incidents.

                                Core capabilities:

                                - Reporter registration and authentication
                                - Digital scam and phishing reporting
                                - Incident impact classification
                                - Warning sign identification
                                - Report management
                                - Safety analyst review and assessment
                                - Role-based access control
                                - Session-based authentication and CSRF protection
                                """)
                        .contact(new Contact()
                                .name("Ngao Development")
                                .url("https://github.com/iamanduru/Ngao")
                        )
                )
                .addServersItem(new Server()
                        .url("/")
                        .description("Current Ngao API server")
                );
    }
}