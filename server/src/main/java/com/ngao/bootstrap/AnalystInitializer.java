package com.ngao.bootstrap;

import com.ngao.dto.request.RegisterRequest;
import com.ngao.entity.UserAccount;
import com.ngao.enums.UserRole;
import com.ngao.repository.UserAccountRepository;

import jakarta.validation.Validator;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
        name = "ngao.bootstrap.analyst.enabled",
        havingValue = "true"
)
public class AnalystInitializer implements ApplicationRunner {

    private static final Logger logger =
            LoggerFactory.getLogger(AnalystInitializer.class);

    private final UserAccountRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final Validator validator;

    @Value("${ngao.bootstrap.analyst.name}")
    private String analystName;

    @Value("${ngao.bootstrap.analyst.email}")
    private String analystEmail;

    @Value("${ngao.bootstrap.analyst.password}")
    private String analystPassword;


    public AnalystInitializer(
            UserAccountRepository userRepository,
            PasswordEncoder passwordEncoder,
            Validator validator
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.validator = validator;
    }


    @Override
    public void run(ApplicationArguments args) {

        RegisterRequest credentials = new RegisterRequest(
                analystName,
                analystEmail,
                analystPassword
        );

        // Validate the configured account information

        var violations = validator.validate(credentials);

        if (!violations.isEmpty()) {

            violations.forEach(violation ->
                    logger.error(
                            "Analyst validation failed: {} - {}",
                            violation.getPropertyPath(),
                            violation.getMessage()
                    )
            );

            throw new IllegalStateException(
                    "Invalid analyst bootstrap configuration."
            );
        }


        // Check whether the account already exists

        var existingAccount =
                userRepository.findByEmail(credentials.email());

        if (existingAccount.isPresent()) {

            UserAccount account = existingAccount.get();

            if (account.getRole() != UserRole.ANALYST) {

                throw new IllegalStateException(
                        "Cannot provision analyst: email belongs to another account type."
                );
            }

            logger.info(
                    "Analyst account already exists. No changes made."
            );

            return;
        }


        // Hash the analyst password

        String passwordHash =
                passwordEncoder.encode(credentials.password());


        // Create the privileged account

        UserAccount analyst = new UserAccount(
                credentials.name(),
                credentials.email(),
                passwordHash,
                UserRole.ANALYST
        );


        // Persist the account

        userRepository.saveAndFlush(analyst);

        logger.info(
                "Safety Analyst account successfully provisioned."
        );
    }
}