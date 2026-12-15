package com.ngao.dto.request;

import com.ngao.enums.ImpactType;
import com.ngao.enums.PaymentMethod;
import com.ngao.enums.PlatformType;
import com.ngao.enums.ScamCategory;
import com.ngao.enums.WarningSign;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.util.Currency;
import java.util.HashSet;
import java.util.Set;

public class CreateScamReportRequest {

    // Basic report information

    @NotBlank(message = "Title is required.")
    @Size(
            min = 5,
            max = 100,
            message = "Title must be between 5 and 100 characters."
    )
    private String title;

    @NotBlank(message = "Description is required.")
    @Size(
            min = 20,
            max = 2000,
            message = "Description must be between 20 and 2000 characters."
    )
    private String description;

    @NotNull(message = "Scam category is required.")
    private ScamCategory category;

    @NotNull(message = "Platform is required.")
    private PlatformType platform;

    @Size(
            max = 150,
            message = "Sender or source cannot exceed 150 characters."
    )
    private String senderOrSource;

    @Size(
            max = 500,
            message = "Suspicious URL cannot exceed 500 characters."
    )
    private String suspiciousUrl;

    @PastOrPresent(
            message = "Incident date cannot be in the future."
    )
    private LocalDate incidentDate;


    // Incident impacts

    @NotEmpty(
            message = "Select at least one incident impact."
    )
    @Size(
            max = 10,
            message = "Too many impact types selected."
    )
    private Set<@NotNull ImpactType> impactTypes =
            new HashSet<>();


    // Financial loss information

    @Positive(
            message = "Amount lost must be greater than zero."
    )
    @Digits(
            integer = 12,
            fraction = 2,
            message = "Amount must contain no more than 12 integer digits and 2 decimal places."
    )
    private BigDecimal amountLost;

    @Pattern(
            regexp = "^[A-Z]{3}$",
            message = "Currency must be a three-letter currency code."
    )
    private String currency;

    private PaymentMethod paymentMethod;


    // Warning signs

    @Size(
            max = 9,
            message = "Too many warning signs selected."
    )
    private Set<@NotNull WarningSign> warningSigns =
            new HashSet<>();


    // =========================================
    // Business Rule Validation
    // =========================================

    @AssertTrue(
            message = "No confirmed harm or unknown impact cannot be combined with other impacts."
    )
    public boolean isImpactSelectionValid() {

        if (impactTypes == null || impactTypes.isEmpty()) {
            return true;
        }

        boolean containsExclusiveImpact =
                impactTypes.contains(ImpactType.NO_CONFIRMED_HARM)
                || impactTypes.contains(ImpactType.UNKNOWN);

        return !containsExclusiveImpact
                || impactTypes.size() == 1;
    }


    @AssertTrue(
            message = "Financial details are only permitted when financial loss is selected. A currency is required when an amount is provided."
    )
    public boolean isFinancialInformationValid() {

        if (impactTypes == null) {
            return true;
        }

        boolean hasFinancialLoss =
                impactTypes.contains(ImpactType.FINANCIAL_LOSS);

        if (!hasFinancialLoss) {

            return amountLost == null
                    && currency == null
                    && paymentMethod == null;
        }

        if (amountLost != null) {

            return currency != null
                    && !currency.isBlank();
        }

        return true;
    }


    @AssertTrue(
            message = "Enter a recognised currency code."
    )
    public boolean isCurrencyValid() {

        if (currency == null) {
            return true;
        }

        try {

            Currency.getInstance(currency);
            return true;

        } catch (IllegalArgumentException exception) {

            return false;
        }
    }


    @AssertTrue(
            message = "Suspicious URL must be a valid HTTP or HTTPS URL."
    )
    public boolean isSuspiciousUrlValid() {

        if (suspiciousUrl == null || suspiciousUrl.isBlank()) {
            return true;
        }

        try {

            URI uri = URI.create(suspiciousUrl);

            String scheme = uri.getScheme();

            boolean validScheme =
                    "http".equalsIgnoreCase(scheme)
                    || "https".equalsIgnoreCase(scheme);

            return validScheme
                    && uri.getHost() != null
                    && uri.getUserInfo() == null;

        } catch (IllegalArgumentException exception) {

            return false;
        }
    }


    // =========================================
    // Getters and Setters
    // =========================================

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }


    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }


    public ScamCategory getCategory() {
        return category;
    }

    public void setCategory(ScamCategory category) {
        this.category = category;
    }


    public PlatformType getPlatform() {
        return platform;
    }

    public void setPlatform(PlatformType platform) {
        this.platform = platform;
    }


    public String getSenderOrSource() {
        return senderOrSource;
    }

    public void setSenderOrSource(String senderOrSource) {
        this.senderOrSource = senderOrSource;
    }


    public String getSuspiciousUrl() {
        return suspiciousUrl;
    }

    public void setSuspiciousUrl(String suspiciousUrl) {
        this.suspiciousUrl = suspiciousUrl;
    }


    public LocalDate getIncidentDate() {
        return incidentDate;
    }

    public void setIncidentDate(LocalDate incidentDate) {
        this.incidentDate = incidentDate;
    }


    public Set<ImpactType> getImpactTypes() {
        return impactTypes;
    }

    public void setImpactTypes(Set<ImpactType> impactTypes) {
        this.impactTypes = impactTypes;
    }


    public BigDecimal getAmountLost() {
        return amountLost;
    }

    public void setAmountLost(BigDecimal amountLost) {
        this.amountLost = amountLost;
    }


    public String getCurrency() {
        return currency;
    }

    public void setCurrency(String currency) {
        this.currency = currency;
    }


    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }


    public Set<WarningSign> getWarningSigns() {
        return warningSigns;
    }

    public void setWarningSigns(Set<WarningSign> warningSigns) {
        this.warningSigns = warningSigns;
    }
}