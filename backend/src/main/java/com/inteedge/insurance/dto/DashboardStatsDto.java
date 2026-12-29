package com.inteedge.insurance.dto;

import java.math.BigDecimal;
import java.util.List;

public class DashboardStatsDto {

    public static class WorkerDashboardStats {
        private long totalPolicies;
        private long activeClaims;
        private long approvedClaims;
        private long pendingClaims;
        private BigDecimal totalClaimedAmount;
        private BigDecimal totalDisbursedAmount;
        private List<ClaimDto.ClaimResponse> recentClaims;

        // Getters and Setters
        public long getTotalPolicies() { return totalPolicies; }
        public void setTotalPolicies(long totalPolicies) { this.totalPolicies = totalPolicies; }
        public long getActiveClaims() { return activeClaims; }
        public void setActiveClaims(long activeClaims) { this.activeClaims = activeClaims; }
        public long getApprovedClaims() { return approvedClaims; }
        public void setApprovedClaims(long approvedClaims) { this.approvedClaims = approvedClaims; }
        public long getPendingClaims() { return pendingClaims; }
        public void setPendingClaims(long pendingClaims) { this.pendingClaims = pendingClaims; }
        public BigDecimal getTotalClaimedAmount() { return totalClaimedAmount; }
        public void setTotalClaimedAmount(BigDecimal totalClaimedAmount) { this.totalClaimedAmount = totalClaimedAmount; }
        public BigDecimal getTotalDisbursedAmount() { return totalDisbursedAmount; }
        public void setTotalDisbursedAmount(BigDecimal totalDisbursedAmount) { this.totalDisbursedAmount = totalDisbursedAmount; }
        public List<ClaimDto.ClaimResponse> getRecentClaims() { return recentClaims; }
        public void setRecentClaims(List<ClaimDto.ClaimResponse> recentClaims) { this.recentClaims = recentClaims; }
    }

    public static class AdminDashboardStats {
        private long totalWorkers;
        private long totalPolicies;
        private long totalClaims;
        private long pendingClaims;
        private long underReviewClaims;
        private long approvedClaims;
        private long rejectedClaims;
        private long disbursedClaims;
        private BigDecimal totalClaimedAmount;
        private BigDecimal totalDisbursedAmount;
        private double approvalRate;
        private List<ClaimDto.ClaimResponse> recentClaims;
        private List<WorkerDto.WorkerSummaryDto> recentWorkers;

        // Getters and Setters
        public long getTotalWorkers() { return totalWorkers; }
        public void setTotalWorkers(long totalWorkers) { this.totalWorkers = totalWorkers; }
        public long getTotalPolicies() { return totalPolicies; }
        public void setTotalPolicies(long totalPolicies) { this.totalPolicies = totalPolicies; }
        public long getTotalClaims() { return totalClaims; }
        public void setTotalClaims(long totalClaims) { this.totalClaims = totalClaims; }
        public long getPendingClaims() { return pendingClaims; }
        public void setPendingClaims(long pendingClaims) { this.pendingClaims = pendingClaims; }
        public long getUnderReviewClaims() { return underReviewClaims; }
        public void setUnderReviewClaims(long underReviewClaims) { this.underReviewClaims = underReviewClaims; }
        public long getApprovedClaims() { return approvedClaims; }
        public void setApprovedClaims(long approvedClaims) { this.approvedClaims = approvedClaims; }
        public long getRejectedClaims() { return rejectedClaims; }
        public void setRejectedClaims(long rejectedClaims) { this.rejectedClaims = rejectedClaims; }
        public long getDisbursedClaims() { return disbursedClaims; }
        public void setDisbursedClaims(long disbursedClaims) { this.disbursedClaims = disbursedClaims; }
        public BigDecimal getTotalClaimedAmount() { return totalClaimedAmount; }
        public void setTotalClaimedAmount(BigDecimal totalClaimedAmount) { this.totalClaimedAmount = totalClaimedAmount; }
        public BigDecimal getTotalDisbursedAmount() { return totalDisbursedAmount; }
        public void setTotalDisbursedAmount(BigDecimal totalDisbursedAmount) { this.totalDisbursedAmount = totalDisbursedAmount; }
        public double getApprovalRate() { return approvalRate; }
        public void setApprovalRate(double approvalRate) { this.approvalRate = approvalRate; }
        public List<ClaimDto.ClaimResponse> getRecentClaims() { return recentClaims; }
        public void setRecentClaims(List<ClaimDto.ClaimResponse> recentClaims) { this.recentClaims = recentClaims; }
        public List<WorkerDto.WorkerSummaryDto> getRecentWorkers() { return recentWorkers; }
        public void setRecentWorkers(List<WorkerDto.WorkerSummaryDto> recentWorkers) { this.recentWorkers = recentWorkers; }
    }

    public static class OfficerDashboardStats {
        private long assignedClaims;
        private long pendingVerification;
        private long docsRequired;
        private long approvedByMe;
        private List<ClaimDto.ClaimResponse> priorityClaims;

        // Getters and Setters
        public long getAssignedClaims() { return assignedClaims; }
        public void setAssignedClaims(long assignedClaims) { this.assignedClaims = assignedClaims; }
        public long getPendingVerification() { return pendingVerification; }
        public void setPendingVerification(long pendingVerification) { this.pendingVerification = pendingVerification; }
        public long getDocsRequired() { return docsRequired; }
        public void setDocsRequired(long docsRequired) { this.docsRequired = docsRequired; }
        public long getApprovedByMe() { return approvedByMe; }
        public void setApprovedByMe(long approvedByMe) { this.approvedByMe = approvedByMe; }
        public List<ClaimDto.ClaimResponse> getPriorityClaims() { return priorityClaims; }
        public void setPriorityClaims(List<ClaimDto.ClaimResponse> priorityClaims) { this.priorityClaims = priorityClaims; }
    }
}
