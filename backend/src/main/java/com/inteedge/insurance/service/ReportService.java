package com.inteedge.insurance.service;

import com.inteedge.insurance.dto.DashboardStatsDto;
import com.inteedge.insurance.dto.ReportDto;
import com.inteedge.insurance.dto.WorkerDto;
import com.inteedge.insurance.entity.ClaimStatus;
import com.inteedge.insurance.entity.InsuranceClaim;
import com.inteedge.insurance.entity.InsurancePolicy;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private InsuranceClaimRepository claimRepository;

    @Autowired
    private WorkerRepository workerRepository;

    @Autowired
    private InsurancePolicyRepository policyRepository;

    @Autowired
    private WorkerPolicyRepository workerPolicyRepository;

    @Autowired
    private ClaimService claimService;

    public DashboardStatsDto.WorkerDashboardStats getWorkerDashboardStats(Long workerId) {
        DashboardStatsDto.WorkerDashboardStats stats = new DashboardStatsDto.WorkerDashboardStats();
        stats.setTotalPolicies(workerPolicyRepository.countByWorkerId(workerId));
        stats.setActiveClaims(claimRepository.countActiveClaimsByWorkerId(workerId));
        stats.setApprovedClaims(claimRepository.countByWorkerIdAndStatus(workerId, ClaimStatus.APPROVED) +
                claimRepository.countByWorkerIdAndStatus(workerId, ClaimStatus.DISBURSED));
        stats.setPendingClaims(claimRepository.countByWorkerIdAndStatus(workerId, ClaimStatus.PENDING));

        List<InsuranceClaim> claims = claimRepository.findByWorkerIdOrderByCreatedAtDesc(workerId);
        BigDecimal totalClaimed = claims.stream()
                .map(InsuranceClaim::getClaimAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalDisbursed = claims.stream()
                .filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED)
                .map(c -> c.getApprovedAmount() != null ? c.getApprovedAmount() : c.getClaimAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.setTotalClaimedAmount(totalClaimed);
        stats.setTotalDisbursedAmount(totalDisbursed);
        stats.setRecentClaims(claims.stream().limit(5).map(c -> claimService.getClaimById(c.getId())).collect(Collectors.toList()));
        return stats;
    }

    public DashboardStatsDto.AdminDashboardStats getAdminDashboardStats() {
        DashboardStatsDto.AdminDashboardStats stats = new DashboardStatsDto.AdminDashboardStats();
        stats.setTotalWorkers(workerRepository.count());
        stats.setTotalPolicies(policyRepository.count());
        stats.setTotalClaims(claimRepository.count());
        stats.setPendingClaims(claimRepository.countByStatus(ClaimStatus.PENDING));
        stats.setUnderReviewClaims(claimRepository.countByStatus(ClaimStatus.UNDER_REVIEW) +
                claimRepository.countByStatus(ClaimStatus.DOCS_VERIFIED) +
                claimRepository.countByStatus(ClaimStatus.DOCS_REQUIRED));
        stats.setApprovedClaims(claimRepository.countByStatus(ClaimStatus.APPROVED));
        stats.setRejectedClaims(claimRepository.countByStatus(ClaimStatus.REJECTED));
        stats.setDisbursedClaims(claimRepository.countByStatus(ClaimStatus.DISBURSED));

        BigDecimal totalClaimed = claimRepository.sumTotalClaimedAmount();
        BigDecimal totalDisbursed = claimRepository.sumTotalDisbursedAmount();
        stats.setTotalClaimedAmount(totalClaimed != null ? totalClaimed : BigDecimal.ZERO);
        stats.setTotalDisbursedAmount(totalDisbursed != null ? totalDisbursed : BigDecimal.ZERO);

        long totalDecided = stats.getApprovedClaims() + stats.getDisbursedClaims() + stats.getRejectedClaims();
        if (totalDecided > 0) {
            double rate = (double) (stats.getApprovedClaims() + stats.getDisbursedClaims()) / totalDecided * 100.0;
            stats.setApprovalRate(Math.round(rate * 10.0) / 10.0);
        } else {
            stats.setApprovalRate(0.0);
        }

        // Recent claims
        stats.setRecentClaims(claimRepository.findAll(PageRequest.of(0, 6, Sort.by("createdAt").descending()))
                .map(c -> claimService.getClaimById(c.getId())).getContent());

        // Recent workers
        stats.setRecentWorkers(workerRepository.findAll(PageRequest.of(0, 5, Sort.by("createdAt").descending()))
                .map(this::mapWorkerToSummaryDto).getContent());

        return stats;
    }

    public DashboardStatsDto.OfficerDashboardStats getOfficerDashboardStats(Long officerId) {
        DashboardStatsDto.OfficerDashboardStats stats = new DashboardStatsDto.OfficerDashboardStats();
        List<InsuranceClaim> assigned = claimRepository.findByAssignedOfficerIdOrderByCreatedAtDesc(officerId);

        stats.setAssignedClaims(assigned.size());
        stats.setPendingVerification(assigned.stream().filter(c -> c.getStatus() == ClaimStatus.UNDER_REVIEW || c.getStatus() == ClaimStatus.PENDING).count());
        stats.setDocsRequired(assigned.stream().filter(c -> c.getStatus() == ClaimStatus.DOCS_REQUIRED).count());
        stats.setApprovedByMe(assigned.stream().filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED).count());

        stats.setPriorityClaims(assigned.stream().limit(6).map(c -> claimService.getClaimById(c.getId())).collect(Collectors.toList()));
        return stats;
    }

    public ReportDto.ComprehensiveReportResponse getComprehensiveReport() {
        ReportDto.ComprehensiveReportResponse report = new ReportDto.ComprehensiveReportResponse();
        List<InsuranceClaim> allClaims = claimRepository.findAll();

        report.setTotalClaims(allClaims.size());
        BigDecimal totalClaimAmount = allClaims.stream()
                .map(InsuranceClaim::getClaimAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalDisbursed = allClaims.stream()
                .filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED)
                .map(c -> c.getApprovedAmount() != null ? c.getApprovedAmount() : c.getClaimAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        report.setTotalClaimAmount(totalClaimAmount);
        report.setTotalDisbursedAmount(totalDisbursed);

        // Compute real approval rate from database records
        long decidedCount = allClaims.stream()
                .filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED || c.getStatus() == ClaimStatus.REJECTED)
                .count();
        long approvedOrDisbursed = allClaims.stream()
                .filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED)
                .count();
        double approvalRate = decidedCount > 0
                ? Math.round(((double) approvedOrDisbursed / decidedCount * 100.0) * 10.0) / 10.0
                : 0.0;
        report.setClaimApprovalRate(approvalRate);

        // Compute real average turnaround days for decided claims
        double avgDays = allClaims.stream()
                .filter(c -> (c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED || c.getStatus() == ClaimStatus.REJECTED)
                        && c.getCreatedAt() != null && c.getUpdatedAt() != null)
                .mapToDouble(c -> Math.max(0.1, Duration.between(c.getCreatedAt(), c.getUpdatedAt()).toHours() / 24.0))
                .average()
                .orElse(0.0);
        report.setAverageTurnaroundDays(Math.round(avgDays * 10.0) / 10.0);

        // Status Breakdown (live from DB)
        Map<ClaimStatus, Long> countsByStatus = allClaims.stream()
                .collect(Collectors.groupingBy(InsuranceClaim::getStatus, Collectors.counting()));
        long total = allClaims.isEmpty() ? 1 : allClaims.size();
        List<ReportDto.StatusBreakdown> statusBreakdowns = new ArrayList<>();
        for (ClaimStatus s : ClaimStatus.values()) {
            long count = countsByStatus.getOrDefault(s, 0L);
            double pct = allClaims.isEmpty() ? 0.0 : Math.round(((double) count / total * 100.0) * 10.0) / 10.0;
            statusBreakdowns.add(new ReportDto.StatusBreakdown(s.name(), count, pct));
        }
        report.setStatusBreakdown(statusBreakdowns);

        // Policy Distribution (live from DB)
        List<InsurancePolicy> policies = policyRepository.findAll();
        List<ReportDto.PolicyDistribution> policyDist = new ArrayList<>();
        for (InsurancePolicy p : policies) {
            long count = allClaims.stream().filter(c -> c.getPolicy().getId().equals(p.getId())).count();
            BigDecimal sum = allClaims.stream()
                    .filter(c -> c.getPolicy().getId().equals(p.getId()))
                    .map(InsuranceClaim::getClaimAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            policyDist.add(new ReportDto.PolicyDistribution(p.getTitle(), p.getCategory(), count, sum));
        }
        report.setPolicyDistribution(policyDist);

        // Monthly Trends (100% derived from database claims grouped by YearMonth)
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM yyyy");
        Map<YearMonth, List<InsuranceClaim>> groupedByMonth = new TreeMap<>();
        YearMonth currentYm = YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            groupedByMonth.put(currentYm.minusMonths(i), new ArrayList<>());
        }
        for (InsuranceClaim c : allClaims) {
            if (c.getCreatedAt() != null) {
                YearMonth ym = YearMonth.from(c.getCreatedAt());
                groupedByMonth.computeIfAbsent(ym, k -> new ArrayList<>()).add(c);
            }
        }

        List<ReportDto.MonthlyTrend> trends = new ArrayList<>();
        for (Map.Entry<YearMonth, List<InsuranceClaim>> entry : groupedByMonth.entrySet()) {
            List<InsuranceClaim> monthClaims = entry.getValue();
            long submitted = monthClaims.size();
            long approved = monthClaims.stream()
                    .filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED)
                    .count();
            long rejected = monthClaims.stream()
                    .filter(c -> c.getStatus() == ClaimStatus.REJECTED)
                    .count();
            BigDecimal disbursed = monthClaims.stream()
                    .filter(c -> c.getStatus() == ClaimStatus.APPROVED || c.getStatus() == ClaimStatus.DISBURSED)
                    .map(c -> c.getApprovedAmount() != null ? c.getApprovedAmount() : c.getClaimAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            trends.add(new ReportDto.MonthlyTrend(entry.getKey().format(fmt), submitted, approved, rejected, disbursed));
        }
        report.setMonthlyTrends(trends);

        return report;
    }

    private WorkerDto.WorkerSummaryDto mapWorkerToSummaryDto(Worker worker) {
        WorkerDto.WorkerSummaryDto dto = new WorkerDto.WorkerSummaryDto();
        dto.setId(worker.getId());
        dto.setUserId(worker.getUser().getId());
        dto.setFullName(worker.getUser().getFullName());
        dto.setEmail(worker.getUser().getEmail());
        dto.setPhone(worker.getUser().getPhone());
        dto.setEsicIpNumber(worker.getEsicIpNumber());
        dto.setAadhaarNumber(worker.getAadhaarNumber());
        dto.setEmployerName(worker.getEmployerName());
        dto.setMonthlyWage(worker.getMonthlyWage());
        dto.setState(worker.getState());
        dto.setDistrict(worker.getDistrict());
        dto.setActive(worker.getUser().isActive());
        dto.setCreatedAt(worker.getCreatedAt());
        return dto;
    }
}
