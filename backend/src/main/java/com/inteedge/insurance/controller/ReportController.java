package com.inteedge.insurance.controller;

import com.inteedge.insurance.dto.DashboardStatsDto;
import com.inteedge.insurance.dto.ReportDto;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.exception.BadRequestException;
import com.inteedge.insurance.repository.WorkerRepository;
import com.inteedge.insurance.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @Autowired
    private WorkerRepository workerRepository;

    @GetMapping("/worker-dashboard")
    @PreAuthorize("hasRole('WORKER')")
    public ResponseEntity<DashboardStatsDto.WorkerDashboardStats> getWorkerDashboard(@AuthenticationPrincipal User user) {
        Worker worker = workerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Worker record not linked to user"));
        DashboardStatsDto.WorkerDashboardStats stats = reportService.getWorkerDashboardStats(worker.getId());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/admin-dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardStatsDto.AdminDashboardStats> getAdminDashboard() {
        DashboardStatsDto.AdminDashboardStats stats = reportService.getAdminDashboardStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/officer-dashboard")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<DashboardStatsDto.OfficerDashboardStats> getOfficerDashboard(@AuthenticationPrincipal User user) {
        DashboardStatsDto.OfficerDashboardStats stats = reportService.getOfficerDashboardStats(user.getId());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/analytics")
    @PreAuthorize("hasAnyRole('ADMIN', 'OFFICER')")
    public ResponseEntity<ReportDto.ComprehensiveReportResponse> getAnalytics() {
        ReportDto.ComprehensiveReportResponse report = reportService.getComprehensiveReport();
        return ResponseEntity.ok(report);
    }
}
