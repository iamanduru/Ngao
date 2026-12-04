package com.ngao.service;

import com.ngao.dto.request.CreateScamReportRequest;
import com.ngao.dto.response.ScamReportResponse;
import com.ngao.entity.ScamReport;
import com.ngao.entity.UserAccount;
import com.ngao.enums.ReportStatus;
import com.ngao.enums.UserRole;
import com.ngao.exception.BusinessRuleException;
import com.ngao.exception.ResourceNotFoundException;
import com.ngao.mapper.ScamReportMapper;
import com.ngao.repository.ScamReportRepository;
import com.ngao.repository.UserAccountRepository;

import org.springframework.data.domain.Sort;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ScamReportService {

    private final ScamReportRepository reportRepository;
    private final UserAccountRepository userRepository;
    private final ScamReportMapper reportMapper;


    // Constructor injection

    public ScamReportService(
            ScamReportRepository reportRepository,
            UserAccountRepository userRepository,
            ScamReportMapper reportMapper
    ) {
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.reportMapper = reportMapper;
    }


    // =========================================
    // CREATE REPORT
    // =========================================

    @Transactional
    public ScamReportResponse createReport(
            CreateScamReportRequest request
    ) {

        UserAccount reporter = getCurrentUser();

        requireRole(reporter, UserRole.REPORTER);

        ScamReport report = reportMapper.toEntity(
                request,
                reporter
        );

        ScamReport savedReport =
                reportRepository.saveAndFlush(report);

        return reportMapper.toResponse(savedReport);
    }


    // =========================================
    // GET REPORTER'S OWN REPORTS
    // =========================================

    public List<ScamReportResponse> getMyReports() {

        UserAccount reporter = getCurrentUser();

        requireRole(reporter, UserRole.REPORTER);

        return reportRepository
                .findByReporter_IdOrderByCreatedAtDesc(
                        reporter.getId()
                )
                .stream()
                .map(reportMapper::toResponse)
                .toList();
    }


    // =========================================
    // GET INDIVIDUAL REPORT
    // =========================================

    public ScamReportResponse getReportById(
            UUID reportId
    ) {

        UserAccount currentUser = getCurrentUser();

        ScamReport report = findReport(reportId);

        if (currentUser.getRole() == UserRole.REPORTER) {

            verifyOwnership(report, currentUser);

        } else {

            requireRole(currentUser, UserRole.ANALYST);
        }

        return reportMapper.toResponse(report);
    }


    // =========================================
    // GET ALL REPORTS - ANALYST ONLY
    // =========================================

    public List<ScamReportResponse> getAllReports() {

        UserAccount analyst = getCurrentUser();

        requireRole(analyst, UserRole.ANALYST);

        return reportRepository
                .findAll(
                        Sort.by(
                                Sort.Direction.DESC,
                                "createdAt"
                        )
                )
                .stream()
                .map(reportMapper::toResponse)
                .toList();
    }


    // =========================================
    // UPDATE REPORT
    // =========================================

    @Transactional
    public ScamReportResponse updateReport(
            UUID reportId,
            CreateScamReportRequest request
    ) {

        UserAccount reporter = getCurrentUser();

        requireRole(reporter, UserRole.REPORTER);

        ScamReport report = findReportForUpdate(reportId);

        verifyOwnership(report, reporter);

        verifyReportIsEditable(report);

        reportMapper.updateEntity(report, request);

        ScamReport updatedReport =
                reportRepository.saveAndFlush(report);

        return reportMapper.toResponse(updatedReport);
    }


    // =========================================
    // DELETE REPORT
    // =========================================

    @Transactional
    public void deleteReport(UUID reportId) {

        UserAccount reporter = getCurrentUser();

        requireRole(reporter, UserRole.REPORTER);

        ScamReport report = findReportForUpdate(reportId);

        verifyOwnership(report, reporter);

        if (report.getStatus() != ReportStatus.SUBMITTED) {

            throw new BusinessRuleException(
                    "Only submitted reports that have not entered review can be deleted."
            );
        }

        reportRepository.delete(report);
    }


    // =========================================
    // AUTHENTICATED USER
    // =========================================

    private UserAccount getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {

            throw new AuthenticationCredentialsNotFoundException(
                    "Authentication is required."
            );
        }

        String email = authentication.getName();

        UserAccount user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new AccessDeniedException(
                                "Account is not available."
                        )
                );

        if (!user.isActive()) {

            throw new AccessDeniedException(
                    "Account is disabled."
            );
        }

        return user;
    }


    // =========================================
    // ROLE VERIFICATION
    // =========================================

    private void requireRole(
            UserAccount user,
            UserRole requiredRole
    ) {

        if (user.getRole() != requiredRole) {

            throw new AccessDeniedException(
                    "You do not have permission to perform this action."
            );
        }
    }


    // =========================================
    // FIND REPORT
    // =========================================

    private ScamReport findReport(UUID reportId) {

        return reportRepository
                .findById(reportId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Report not found."
                        )
                );
    }


    //Find lock report

    private ScamReport findReportForUpdate(
            UUID reportId
    ) {

        return reportRepository
                .findOneById(reportId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Report not found."
                        )
                );
    }


    //Ownership verification - only the reporter who created the report can access it

    private void verifyOwnership(
            ScamReport report,
            UserAccount user
    ) {

        if (!report.getReporter()
                .getId()
                .equals(user.getId())) {

            throw new ResourceNotFoundException(
                    "Report not found."
            );
        }
    }


    //Report editability verification - only submitted reports can be edited

    private void verifyReportIsEditable(
            ScamReport report
    ) {

        if (report.getStatus() != ReportStatus.SUBMITTED) {

            throw new BusinessRuleException(
                    "Only submitted reports that have not entered review can be edited."
            );
        }
    }
}