package com.ngao.controller;

import com.ngao.dto.request.CreateScamReportRequest;
import com.ngao.dto.request.UpdateReportReviewRequest;
import com.ngao.dto.response.ScamReportResponse;
import com.ngao.service.ScamReportService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
public class ScamReportController {

    private final ScamReportService reportService;

    // Constructor injection

    public ScamReportController(
            ScamReportService reportService
    ) {
        this.reportService = reportService;
    }


    // CREATE REPORT

    @PostMapping
    public ResponseEntity<ScamReportResponse> createReport(
            @Valid @RequestBody CreateScamReportRequest request
    ) {

        ScamReportResponse response =
                reportService.createReport(request);

        URI location = URI.create(
                "/api/reports/" + response.id()
        );

        return ResponseEntity
                .created(location)
                .body(response);
    }


    // GET REPORTER'S OWN REPORTS

    @GetMapping("/mine")
    public ResponseEntity<List<ScamReportResponse>> getMyReports() {

        return ResponseEntity.ok(
                reportService.getMyReports()
        );
    }


    // GET ALL REPORTS - ANALYST ONLY

    @GetMapping
    public ResponseEntity<List<ScamReportResponse>> getAllReports() {

        return ResponseEntity.ok(
                reportService.getAllReports()
        );
    }


    // GET INDIVIDUAL REPORT

    @GetMapping("/{reportId}")
    public ResponseEntity<ScamReportResponse> getReportById(
            @PathVariable("reportId") UUID reportId
    ) {

        return ResponseEntity.ok(
                reportService.getReportById(reportId)
        );
    }


    // UPDATE REPORT

    @PutMapping("/{reportId}")
    public ResponseEntity<ScamReportResponse> updateReport(
            @PathVariable("reportId") UUID reportId,
            @Valid @RequestBody CreateScamReportRequest request
    ) {

        return ResponseEntity.ok(
                reportService.updateReport(
                        reportId,
                        request
                )
        );
    }


    // DELETE REPORT

    @DeleteMapping("/{reportId}")
    public ResponseEntity<Void> deleteReport(
            @PathVariable("reportId") UUID reportId
    ) {

        reportService.deleteReport(reportId);

        return ResponseEntity
                .noContent()
                .build();
    }


    // ANALYST REPORT REVIEW

    @PatchMapping("/{reportId}/review")
    public ResponseEntity<ScamReportResponse> updateReportReview(
            @PathVariable("reportId") UUID reportId,
            @Valid @RequestBody UpdateReportReviewRequest request
    ) {

        return ResponseEntity.ok(
                reportService.updateReportReview(
                        reportId,
                        request
                )
        );
    }

}