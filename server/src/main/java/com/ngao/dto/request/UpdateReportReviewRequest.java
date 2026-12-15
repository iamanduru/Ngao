package com.ngao.dto.request;

import com.ngao.enums.AssessmentOutcome;
import com.ngao.enums.ReportStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateReportReviewRequest(
    @NotNull (message = "Report status is required.")

    ReportStatus status,

    AssessmentOutcome assessmentOutcome
) {
    
}
