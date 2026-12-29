package com.inteedge.insurance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PolicyDto {

    public static class PolicyRequest {
        @NotBlank(message = "Policy code is required")
        private String policyCode;

        @NotBlank(message = "Title is required")
        private String title;

        @NotBlank(message = "Category is required")
        private String category;

        @NotBlank(message = "Description is required")
        private String description;

        @NotNull(message = "Max coverage amount is required")
        private BigDecimal maxCoverageAmount;

        private BigDecimal wagePercentage = new BigDecimal("70.00");
        private int minContributionMonths = 6;

        @NotBlank(message = "Eligibility criteria is required")
        private String eligibilityCriteria;

        @NotBlank(message = "Required documents list is required")
        private String requiredDocuments;

        private String icon = "Shield";
        private boolean active = true;

        // Getters and Setters
        public String getPolicyCode() { return policyCode; }
        public void setPolicyCode(String policyCode) { this.policyCode = policyCode; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public BigDecimal getMaxCoverageAmount() { return maxCoverageAmount; }
        public void setMaxCoverageAmount(BigDecimal maxCoverageAmount) { this.maxCoverageAmount = maxCoverageAmount; }
        public BigDecimal getWagePercentage() { return wagePercentage; }
        public void setWagePercentage(BigDecimal wagePercentage) { this.wagePercentage = wagePercentage; }
        public int getMinContributionMonths() { return minContributionMonths; }
        public void setMinContributionMonths(int minContributionMonths) { this.minContributionMonths = minContributionMonths; }
        public String getEligibilityCriteria() { return eligibilityCriteria; }
        public void setEligibilityCriteria(String eligibilityCriteria) { this.eligibilityCriteria = eligibilityCriteria; }
        public String getRequiredDocuments() { return requiredDocuments; }
        public void setRequiredDocuments(String requiredDocuments) { this.requiredDocuments = requiredDocuments; }
        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }

    public static class PolicyResponse {
        private Long id;
        private String policyCode;
        private String title;
        private String category;
        private String description;
        private BigDecimal maxCoverageAmount;
        private BigDecimal wagePercentage;
        private int minContributionMonths;
        private String eligibilityCriteria;
        private String requiredDocuments;
        private String icon;
        private boolean active;
        private boolean enrolled;
        private LocalDateTime createdAt;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getPolicyCode() { return policyCode; }
        public void setPolicyCode(String policyCode) { this.policyCode = policyCode; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public BigDecimal getMaxCoverageAmount() { return maxCoverageAmount; }
        public void setMaxCoverageAmount(BigDecimal maxCoverageAmount) { this.maxCoverageAmount = maxCoverageAmount; }
        public BigDecimal getWagePercentage() { return wagePercentage; }
        public void setWagePercentage(BigDecimal wagePercentage) { this.wagePercentage = wagePercentage; }
        public int getMinContributionMonths() { return minContributionMonths; }
        public void setMinContributionMonths(int minContributionMonths) { this.minContributionMonths = minContributionMonths; }
        public String getEligibilityCriteria() { return eligibilityCriteria; }
        public void setEligibilityCriteria(String eligibilityCriteria) { this.eligibilityCriteria = eligibilityCriteria; }
        public String getRequiredDocuments() { return requiredDocuments; }
        public void setRequiredDocuments(String requiredDocuments) { this.requiredDocuments = requiredDocuments; }
        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public boolean isEnrolled() { return enrolled; }
        public void setEnrolled(boolean enrolled) { this.enrolled = enrolled; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
