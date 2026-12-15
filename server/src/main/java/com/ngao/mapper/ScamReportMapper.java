package com.ngao.mapper;

import com.ngao.dto.request.CreateScamReportRequest;
import com.ngao.dto.response.ScamReportResponse;
import com.ngao.entity.ScamReport;
import com.ngao.entity.UserAccount;

import org.springframework.stereotype.Component;

@Component
public class ScamReportMapper {

    // Convert request DTO into a new entity

    public ScamReport toEntity(
            CreateScamReportRequest request,
            UserAccount reporter
    ) {

        ScamReport report = new ScamReport(
                reporter,
                request.getTitle().trim(),
                request.getDescription().trim(),
                request.getCategory(),
                request.getPlatform()
        );

        updateEntity(report, request);

        return report;
    }


    // Update editable report fields

    public void updateEntity(
            ScamReport report,
            CreateScamReportRequest request
    ) {

        report.setTitle(
                request.getTitle().trim()
        );

        report.setDescription(
                request.getDescription().trim()
        );

        report.setCategory(
                request.getCategory()
        );

        report.setPlatform(
                request.getPlatform()
        );

        report.setSenderOrSource(
                normalizeOptionalText(
                        request.getSenderOrSource()
                )
        );

        report.setSuspiciousUrl(
                normalizeOptionalText(
                        request.getSuspiciousUrl()
                )
        );

        report.setIncidentDate(
                request.getIncidentDate()
        );

        // Incident impacts

        report.setImpactTypes(
                request.getImpactTypes()
        );

        // Financial details

        if (report.isFinancialLossOccurred()) {

            report.setAmountLost(
                    request.getAmountLost()
            );

            report.setCurrency(
                    request.getCurrency()
            );

            report.setPaymentMethod(
                    request.getPaymentMethod()
            );

        }

        // Warning signs

        report.setWarningSigns(
                request.getWarningSigns()
        );
    }


    // Convert database entity into response DTO

    public ScamReportResponse toResponse(
            ScamReport report
    ) {

        return new ScamReportResponse(

                report.getId(),

                report.getReporter().getId(),
                report.getReporter().getName(),

                report.getTitle(),
                report.getDescription(),
                report.getCategory(),
                report.getPlatform(),
                report.getSenderOrSource(),
                report.getSuspiciousUrl(),
                report.getIncidentDate(),

                report.getImpactTypes(),

                report.isFinancialLossOccurred(),
                report.getAmountLost(),
                report.getCurrency(),
                report.getPaymentMethod(),

                report.getWarningSigns(),

                report.getStatus(),
                report.getAssessmentOutcome(),

                report.getReviewedBy() != null
                        ? report.getReviewedBy().getName()
                        : null,

                report.getReviewedAt(),

                report.getCreatedAt(),
                report.getUpdatedAt()
        );
    }


    // Convert empty optional fields into null

    private String normalizeOptionalText(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}