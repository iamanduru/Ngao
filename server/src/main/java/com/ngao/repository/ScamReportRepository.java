package com.ngao.repository;

import com.ngao.entity.ScamReport;
import com.ngao.entity.UserAccount;
import com.ngao.enums.ReportStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ScamReportRepository
        extends JpaRepository<ScamReport, UUID> {

    // Find reports belonging to a reporter

    List<ScamReport> findByReporter(
            UserAccount reporter
    );

    List<ScamReport> findByReporterId(
            UUID reporterId
    );


    // Find reports by workflow status

    List<ScamReport> findByStatus(
            ReportStatus status
    );


    // Count reports by workflow status

    long countByStatus(
            ReportStatus status
    );


    // Retrieve a reporter's reports, /tarting with the most recent

    List<ScamReport> findByReporter_IdOrderByCreatedAtDesc(
            UUID reporterId
    );


    // Retrieve and lock a report during a modification transaction

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<ScamReport> findOneById(
            UUID id
    );

}