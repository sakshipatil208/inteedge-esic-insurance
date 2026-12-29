package com.inteedge.insurance.dto;

import java.math.BigDecimal;
import java.util.List;

public class ReportDto {

    public static class MonthlyTrend {
        private String month;
        private long submitted;
        private long approved;
        private long rejected;
        private BigDecimal disbursedAmount;

        public MonthlyTrend(String month, long submitted, long approved, long rejected, BigDecimal disbursedAmount) {
            this.month = month;
            this.submitted = submitted;
            this.approved = approved;
            this.rejected = rejected;
            this.disbursedAmount = disbursedAmount;
        }

        public String getMonth() { return month; }
        public long getSubmitted() { return submitted; }
        public long getApproved() { return approved; }
        public long getRejected() { return rejected; }
        public BigDecimal getDisbursedAmount() { return disbursedAmount; }
    }

    public static class PolicyDistribution {
        private String policyTitle;
        private String category;
        private long claimCount;
        private BigDecimal totalAmount;

        public PolicyDistribution(String policyTitle, String category, long claimCount, BigDecimal totalAmount) {
            this.policyTitle = policyTitle;
            this.category = category;
            this.claimCount = claimCount;
            this.totalAmount = totalAmount;
        }

        public String getPolicyTitle() { return policyTitle; }
        public String getCategory() { return category; }
        public long getClaimCount() { return claimCount; }
        public BigDecimal getTotalAmount() { return totalAmount; }
    }

    public static class StatusBreakdown {
        private String status;
        private long count;
        private double percentage;

        public StatusBreakdown(String status, long count, double percentage) {
            this.status = status;
            this.count = count;
            this.percentage = percentage;
        }

        public String getStatus() { return status; }
        public long getCount() { return count; }
        public double getPercentage() { return percentage; }
    }

    public static class ComprehensiveReportResponse {
        private long totalClaims;
        private BigDecimal totalClaimAmount;
        private BigDecimal totalDisbursedAmount;
        private double averageTurnaroundDays;
        private double claimApprovalRate;
        private List<MonthlyTrend> monthlyTrends;
        private List<PolicyDistribution> policyDistribution;
        private List<StatusBreakdown> statusBreakdown;

        // Getters and Setters
        public long getTotalClaims() { return totalClaims; }
        public void setTotalClaims(long totalClaims) { this.totalClaims = totalClaims; }
        public BigDecimal getTotalClaimAmount() { return totalClaimAmount; }
        public void setTotalClaimAmount(BigDecimal totalClaimAmount) { this.totalClaimAmount = totalClaimAmount; }
        public BigDecimal getTotalDisbursedAmount() { return totalDisbursedAmount; }
        public void setTotalDisbursedAmount(BigDecimal totalDisbursedAmount) { this.totalDisbursedAmount = totalDisbursedAmount; }
        public double getAverageTurnaroundDays() { return averageTurnaroundDays; }
        public void setAverageTurnaroundDays(double averageTurnaroundDays) { this.averageTurnaroundDays = averageTurnaroundDays; }
        public double getClaimApprovalRate() { return claimApprovalRate; }
        public void setClaimApprovalRate(double claimApprovalRate) { this.claimApprovalRate = claimApprovalRate; }
        public List<MonthlyTrend> getMonthlyTrends() { return monthlyTrends; }
        public void setMonthlyTrends(List<MonthlyTrend> monthlyTrends) { this.monthlyTrends = monthlyTrends; }
        public List<PolicyDistribution> getPolicyDistribution() { return policyDistribution; }
        public void setPolicyDistribution(List<PolicyDistribution> policyDistribution) { this.policyDistribution = policyDistribution; }
        public List<StatusBreakdown> getStatusBreakdown() { return statusBreakdown; }
        public void setStatusBreakdown(List<StatusBreakdown> statusBreakdown) { this.statusBreakdown = statusBreakdown; }
    }
}
