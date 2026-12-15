package com.ngao.dto.request;

import com.ngao.enums.ImpactType;
import com.ngao.enums.PaymentMethod;
import com.ngao.enums.PlatformType;
import com.ngao.enums.ScamCategory;
import com.ngao.enums.WarningSign;

import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CreateScamReportRequestTest {

    private static ValidatorFactory validatorFactory;

    private static Validator validator;


    // Initialize the Jakarta Bean Validator

    @BeforeAll
    static void setUp() {

        validatorFactory =
                Validation.buildDefaultValidatorFactory();

        validator =
                validatorFactory.getValidator();
    }


    // Release resources after running all tests

    @AfterAll
    static void tearDown() {

        validatorFactory.close();
    }


    // Create a reusable valid report

    private CreateScamReportRequest validRequest() {

        CreateScamReportRequest request =
                new CreateScamReportRequest();

        request.setTitle(
                "Suspicious verification email"
        );

        request.setDescription(
                "I received a suspicious email asking me "
                + "to verify my account through an unknown website."
        );

        request.setCategory(
                ScamCategory.PHISHING
        );

        request.setPlatform(
                PlatformType.EMAIL
        );

        request.setSuspiciousUrl(
                "https://verification.example/login"
        );

        request.setImpactTypes(
                Set.of(ImpactType.NO_CONFIRMED_HARM)
        );

        request.setWarningSigns(
                Set.of(WarningSign.SUSPICIOUS_LINK)
        );

        return request;
    }


    // Test 1: Accept a valid report

    @Test
    void shouldAcceptValidReport() {

        CreateScamReportRequest request =
                validRequest();

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }


    // Test 2: Reject invalid title and description

    @Test
    void shouldRejectInvalidTitleAndDescription() {

        CreateScamReportRequest request =
                validRequest();

        request.setTitle("Hi");

        request.setDescription("Test");

        var violations =
                validator.validate(request);

        assertTrue(
                violations.stream().anyMatch(
                        violation -> violation
                                .getPropertyPath()
                                .toString()
                                .equals("title")
                )
        );

        assertTrue(
                violations.stream().anyMatch(
                        violation -> violation
                                .getPropertyPath()
                                .toString()
                                .equals("description")
                )
        );
    }


    // Test 3: Reject missing required fields

    @Test
    void shouldRejectMissingRequiredFields() {

        CreateScamReportRequest request =
                validRequest();

        request.setCategory(null);

        request.setPlatform(null);

        var violations =
                validator.validate(request);

        assertTrue(
                violations.stream().anyMatch(
                        violation -> violation
                                .getPropertyPath()
                                .toString()
                                .equals("category")
                )
        );

        assertTrue(
                violations.stream().anyMatch(
                        violation -> violation
                                .getPropertyPath()
                                .toString()
                                .equals("platform")
                )
        );
    }


    // Test 4: Reject unsafe URL protocols

    @Test
    void shouldRejectUnsafeUrl() {

        CreateScamReportRequest request =
                validRequest();

        request.setSuspiciousUrl(
                "javascript:alert('test')"
        );

        assertFalse(
                validator.validate(request).isEmpty()
        );
    }


    // Test 5: Reject inconsistent financial information

    @Test
    void shouldRejectInconsistentFinancialInformation() {

        CreateScamReportRequest request =
                validRequest();

        request.setAmountLost(
                new BigDecimal("50000")
        );

        request.setCurrency("RWF");

        request.setPaymentMethod(
                PaymentMethod.MOBILE_MONEY
        );

        assertFalse(
                validator.validate(request).isEmpty()
        );
    }


    // Test 6: Accept a valid financial loss report

    @Test
    void shouldAcceptValidFinancialLossReport() {

        CreateScamReportRequest request =
                validRequest();

        request.setCategory(
                ScamCategory.FAKE_ONLINE_STORE
        );

        request.setPlatform(
                PlatformType.WEBSITE
        );

        request.setImpactTypes(
                Set.of(ImpactType.FINANCIAL_LOSS)
        );

        request.setAmountLost(
                new BigDecimal("50000")
        );

        request.setCurrency("RWF");

        request.setPaymentMethod(
                PaymentMethod.MOBILE_MONEY
        );

        assertTrue(
                validator.validate(request).isEmpty()
        );
    }
}