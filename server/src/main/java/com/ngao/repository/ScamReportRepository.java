package com.ngao.repository;

import com.ngao.entity.ScamReport;
import com.ngao.entity.UserAccount;
import com.ngao.enums.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ScamReportRepository extends JpaRepository<ScamReport, UUID> {

    List<ScamReport> findByReporter(
            UserAccount reporter
    );

    List<ScamReport> findByReporterId(
            UUID reporterId
    );

    List<ScamReport> findByStatus(
            ReportStatus status
    );

    long countByStatus(
            ReportStatus status
    );

}