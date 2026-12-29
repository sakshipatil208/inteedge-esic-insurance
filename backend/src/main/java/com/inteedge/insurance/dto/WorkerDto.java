package com.inteedge.insurance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class WorkerDto {

    public static class WorkerSummaryDto {
        private Long id;
        private Long userId;
        private String fullName;
        private String email;
        private String phone;
        private String esicIpNumber;
        private String aadhaarNumber;
        private String employerName;
        private BigDecimal monthlyWage;
        private String state;
        private String district;
        private boolean active;
        private LocalDateTime createdAt;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getEsicIpNumber() { return esicIpNumber; }
        public void setEsicIpNumber(String esicIpNumber) { this.esicIpNumber = esicIpNumber; }
        public String getAadhaarNumber() { return aadhaarNumber; }
        public void setAadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; }
        public String getEmployerName() { return employerName; }
        public void setEmployerName(String employerName) { this.employerName = employerName; }
        public BigDecimal getMonthlyWage() { return monthlyWage; }
        public void setMonthlyWage(BigDecimal monthlyWage) { this.monthlyWage = monthlyWage; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }

    public static class WorkerUpdateRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;
        private String phone;
        private String employerName;
        private BigDecimal monthlyWage;
        private String address;
        private String state;
        private String district;
        private String pincode;
        private String bankName;
        private String bankAccountNo;
        private String bankIfsc;
        private String branchName;

        // Getters and Setters
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getEmployerName() { return employerName; }
        public void setEmployerName(String employerName) { this.employerName = employerName; }
        public BigDecimal getMonthlyWage() { return monthlyWage; }
        public void setMonthlyWage(BigDecimal monthlyWage) { this.monthlyWage = monthlyWage; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getState() { return state; }
        public void setState(String state) { this.state = state; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getPincode() { return pincode; }
        public void setPincode(String pincode) { this.pincode = pincode; }
        public String getBankName() { return bankName; }
        public void setBankName(String bankName) { this.bankName = bankName; }
        public String getBankAccountNo() { return bankAccountNo; }
        public void setBankAccountNo(String bankAccountNo) { this.bankAccountNo = bankAccountNo; }
        public String getBankIfsc() { return bankIfsc; }
        public void setBankIfsc(String bankIfsc) { this.bankIfsc = bankIfsc; }
        public String getBranchName() { return branchName; }
        public void setBranchName(String branchName) { this.branchName = branchName; }
    }
}
