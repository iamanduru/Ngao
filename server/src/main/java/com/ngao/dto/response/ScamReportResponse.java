package com.ngao.dto.response;

import com.ngao.enums.AssessmentOutcome;
import com.ngao.enums.ImpactType;
import com.ngao.enums.PaymentMethod;
import com.ngao.enums.PlatformType;
import com.ngao.enums.ReportStatus;
import com.ngao.enums.ScamCategory;
import com.ngao.enums.WarningSign;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.UUID;

public record ScamReportResponse(

        // Report identity
        UUID id,

        // Reporter information
        UUID reporterId,
        String reporterName,

        // Basic report information
        String title,
        String description,
        ScamCategory category,
        PlatformType platform,
        String senderOrSource,
        String suspiciousUrl,
        LocalDate incidentDate,

        // Incident impacts
        Set<ImpactType> impactTypes,

        // Financial impact
        boolean financialLossOccurred,
        BigDecimal amountLost,
        String currency,
        PaymentMethod paymentMethod,

        // Warning signs
        Set<WarningSign> warningSigns,

        // Review workflow
        ReportStatus status,
        AssessmentOutcome assessmentOutcome,

        // Reviewer information
        String reviewedBy,
        LocalDateTime reviewedAt,

        // Timestamps
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {

    // Defensive copies to protect response collections
    public ScamReportResponse {

        impactTypes = impactTypes == null
                ? Set.of()
                : Set.copyOf(impactTypes);

        warningSigns = warningSigns == null
                ? Set.of()
                : Set.copyOf(warningSigns);
    }
}