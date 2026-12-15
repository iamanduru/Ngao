package com.ngao.service;

import com.ngao.entity.ScamReport;
import com.ngao.entity.UserAccount;

import com.ngao.enums.ReportStatus;
import com.ngao.enums.UserRole;

import com.ngao.exception.BusinessRuleException;
import com.ngao.exception.ResourceNotFoundException;

import com.ngao.mapper.ScamReportMapper;

import com.ngao.repository.ScamReportRepository;
import com.ngao.repository.UserAccountRepository;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ScamReportServiceTest {

    @Mock
    private ScamReportRepository reportRepository;

    @Mock
    private UserAccountRepository userRepository;

    @Mock
    private ScamReportMapper mapper;

    @InjectMocks
    private ScamReportService reportService;


    // Simulate an authenticated user

    private UserAccount authenticateUser(UserRole role) {

        String email = "test@example.com";

        UserAccount user = mock(UserAccount.class);

        when(user.getRole()).thenReturn(role);

        when(user.isActive()).thenReturn(true);

        when(userRepository.findByEmail(email))
                .thenReturn(Optional.of(user));

        var authentication =
                new UsernamePasswordAuthenticationToken(
                        email,
                        null,
                        List.of(
                                new SimpleGrantedAuthority(
                                        "ROLE_" + role.name()
                                )
                        )
                );

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);

        return user;
    }


    // Clear authentication after every test

    @AfterEach
    void clearSecurityContext() {

        SecurityContextHolder.clearContext();
    }


    // Test 1: Reporter can retrieve their own reports

    @Test
    void shouldAllowReporterToRetrieveOwnReports() {

        UserAccount reporter =
                authenticateUser(UserRole.REPORTER);

        UUID reporterId = UUID.randomUUID();

        when(reporter.getId()).thenReturn(reporterId);

        when(reportRepository
                .findByReporter_IdOrderByCreatedAtDesc(reporterId))
                .thenReturn(List.of());

        var reports = reportService.getMyReports();

        assertNotNull(reports);

        assertTrue(reports.isEmpty());

        verify(reportRepository)
                .findByReporter_IdOrderByCreatedAtDesc(reporterId);
    }


    // Test 2: Reporter cannot access all reports

    @Test
    void shouldPreventReporterFromAccessingAllReports() {

        authenticateUser(UserRole.REPORTER);

        assertThrows(
                AccessDeniedException.class,
                () -> reportService.getAllReports()
        );

        verifyNoInteractions(reportRepository);
    }


    // Test 3: Reporter cannot delete a resolved report

    @Test
    void shouldPreventDeletionOfResolvedReport() {

        UserAccount reporter =
                authenticateUser(UserRole.REPORTER);

        UUID reporterId = UUID.randomUUID();

        UUID reportId = UUID.randomUUID();

        when(reporter.getId()).thenReturn(reporterId);

        ScamReport report = mock(ScamReport.class);

        when(report.getReporter()).thenReturn(reporter);

        when(report.getStatus())
                .thenReturn(ReportStatus.RESOLVED);

        when(reportRepository.findOneById(reportId))
                .thenReturn(Optional.of(report));

        assertThrows(
                BusinessRuleException.class,
                () -> reportService.deleteReport(reportId)
        );

        verify(reportRepository, never())
                .delete(any(ScamReport.class));
    }


    // Test 4: Reporter cannot delete another user's report

    @Test
    void shouldPreventDeletingAnotherReportersReport() {

        UserAccount reporter =
                authenticateUser(UserRole.REPORTER);

        UserAccount otherReporter =
                mock(UserAccount.class);

        UUID reporterId = UUID.randomUUID();

        UUID otherReporterId = UUID.randomUUID();

        UUID reportId = UUID.randomUUID();

        when(reporter.getId())
                .thenReturn(reporterId);

        when(otherReporter.getId())
                .thenReturn(otherReporterId);

        ScamReport report = mock(ScamReport.class);

        when(report.getReporter())
                .thenReturn(otherReporter);

        when(reportRepository.findOneById(reportId))
                .thenReturn(Optional.of(report));

        assertThrows(
                ResourceNotFoundException.class,
                () -> reportService.deleteReport(reportId)
        );

        verify(reportRepository, never())
                .delete(any(ScamReport.class));
    }
}