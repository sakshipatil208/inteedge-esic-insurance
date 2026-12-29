package com.inteedge.insurance.dto;

import com.inteedge.insurance.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class AuthDto {

    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class RegisterRequest {
        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email format")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String password;

        private String phone;

        // Worker Specific Fields
        @NotBlank(message = "ESIC IP Number is required")
        private String esicIpNumber;

        @NotBlank(message = "Aadhaar Number is required")
        private String aadhaarNumber;

        @NotNull(message = "Date of Birth is required")
        private LocalDate dateOfBirth;

        private String gender = "Male";

        @NotBlank(message = "Employer Name is required")
        private String employerName;

        @NotBlank(message = "Establishment Code is required")
        private String establishmentCode;

        private BigDecimal monthlyWage = new BigDecimal("18500.00");

        @NotBlank(message = "Address is required")
        private String address;

        @NotBlank(message = "State is required")
        private String state;

        @NotBlank(message = "District is required")
        private String district;

        @NotBlank(message = "Pincode is required")
        private String pincode;

        @NotBlank(message = "Bank Name is required")
        private String bankName;

        @NotBlank(message = "Bank Account Number is required")
        private String bankAccountNo;

        @NotBlank(message = "Bank IFSC is required")
        private String bankIfsc;

        private String branchName;

        // Getters and Setters
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getEsicIpNumber() { return esicIpNumber; }
        public void setEsicIpNumber(String esicIpNumber) { this.esicIpNumber = esicIpNumber; }
        public String getAadhaarNumber() { return aadhaarNumber; }
        public void setAadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; }
        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getEmployerName() { return employerName; }
        public void setEmployerName(String employerName) { this.employerName = employerName; }
        public String getEstablishmentCode() { return establishmentCode; }
        public void setEstablishmentCode(String establishmentCode) { this.establishmentCode = establishmentCode; }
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

    public static class AuthResponse {
        private String token;
        private Long userId;
        private String email;
        private String fullName;
        private Role role;
        private Long workerId;
        private String esicIpNumber;

        public AuthResponse(String token, Long userId, String email, String fullName, Role role, Long workerId, String esicIpNumber) {
            this.token = token;
            this.userId = userId;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
            this.workerId = workerId;
            this.esicIpNumber = esicIpNumber;
        }

        public String getToken() { return token; }
        public Long getUserId() { return userId; }
        public String getEmail() { return email; }
        public String getFullName() { return fullName; }
        public Role getRole() { return role; }
        public Long getWorkerId() { return workerId; }
        public String getEsicIpNumber() { return esicIpNumber; }
    }

    public static class UserProfileDto {
        private Long userId;
        private String email;
        private String fullName;
        private String phone;
        private Role role;
        private boolean active;
        private Long workerId;
        private String esicIpNumber;
        private String aadhaarNumber;
        private LocalDate dateOfBirth;
        private String gender;
        private String employerName;
        private String establishmentCode;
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
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public Role getRole() { return role; }
        public void setRole(Role role) { this.role = role; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public Long getWorkerId() { return workerId; }
        public void setWorkerId(Long workerId) { this.workerId = workerId; }
        public String getEsicIpNumber() { return esicIpNumber; }
        public void setEsicIpNumber(String esicIpNumber) { this.esicIpNumber = esicIpNumber; }
        public String getAadhaarNumber() { return aadhaarNumber; }
        public void setAadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; }
        public LocalDate getDateOfBirth() { return dateOfBirth; }
        public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
        public String getGender() { return gender; }
        public void setGender(String gender) { this.gender = gender; }
        public String getEmployerName() { return employerName; }
        public void setEmployerName(String employerName) { this.employerName = employerName; }
        public String getEstablishmentCode() { return establishmentCode; }
        public void setEstablishmentCode(String establishmentCode) { this.establishmentCode = establishmentCode; }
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
