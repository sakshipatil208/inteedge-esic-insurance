package com.inteedge.insurance.dto;

import com.inteedge.insurance.entity.ClaimStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class ClaimDto {

    public static class ClaimCreateRequest {
        @NotNull(message = "Policy ID is required")
        private Long policyId;

        @NotNull(message = "Claim amount is required")
        @DecimalMin(value = "100.00", message = "Claim amount must be at least ₹100")
        private BigDecimal claimAmount;

        @NotNull(message = "Incident date is required")
        private LocalDate incidentDate;

        @NotBlank(message = "Hospital or employer name is required")
        private String hospitalOrEmployerName;

        @NotBlank(message = "Diagnosis or reason is required")
        private String diagnosisOrReason;

        // Getters and Setters
        public Long getPolicyId() { return policyId; }
        public void setPolicyId(Long policyId) { this.policyId = policyId; }
        public BigDecimal getClaimAmount() { return claimAmount; }
        public void setClaimAmount(BigDecimal claimAmount) { this.claimAmount = claimAmount; }
        public LocalDate getIncidentDate() { return incidentDate; }
        public void setIncidentDate(LocalDate incidentDate) { this.incidentDate = incidentDate; }
        public String getHospitalOrEmployerName() { return hospitalOrEmployerName; }
        public void setHospitalOrEmployerName(String hospitalOrEmployerName) { this.hospitalOrEmployerName = hospitalOrEmployerName; }
        public String getDiagnosisOrReason() { return diagnosisOrReason; }
        public void setDiagnosisOrReason(String diagnosisOrReason) { this.diagnosisOrReason = diagnosisOrReason; }
    }

    public static class ClaimStatusUpdateRequest {
        @NotNull(message = "Status is required")
        private ClaimStatus status;

        private BigDecimal approvedAmount;
        private String officerRemarks;
        private String additionalDocRequested;

        // Getters and Setters
        public ClaimStatus getStatus() { return status; }
        public void setStatus(ClaimStatus status) { this.status = status; }
        public BigDecimal getApprovedAmount() { return approvedAmount; }
        public void setApprovedAmount(BigDecimal approvedAmount) { this.approvedAmount = approvedAmount; }
        public String getOfficerRemarks() { return officerRemarks; }
        public void setOfficerRemarks(String officerRemarks) { this.officerRemarks = officerRemarks; }
        public String getAdditionalDocRequested() { return additionalDocRequested; }
        public void setAdditionalDocRequested(String additionalDocRequested) { this.additionalDocRequested = additionalDocRequested; }
    }

    public static class ClaimResponse {
        private Long id;
        private String claimNumber;
        private Long workerId;
        private String workerName;
        private String esicIpNumber;
        private String aadhaarNumber;
        private String workerPhone;
        private String workerBankDetails;
        private Long policyId;
        private String policyCode;
        private String policyTitle;
        private String policyCategory;
        private BigDecimal claimAmount;
        private BigDecimal approvedAmount;
        private LocalDate incidentDate;
        private String hospitalOrEmployerName;
        private String diagnosisOrReason;
        private ClaimStatus status;
        private Long assignedOfficerId;
        private String assignedOfficerName;
        private String officerRemarks;
        private String additionalDocRequested;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private List<ClaimDocumentDto> documents;
        private List<ClaimStatusHistoryDto> statusHistories;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getClaimNumber() { return claimNumber; }
        public void setClaimNumber(String claimNumber) { this.claimNumber = claimNumber; }
        public Long getWorkerId() { return workerId; }
        public void setWorkerId(Long workerId) { this.workerId = workerId; }
        public String getWorkerName() { return workerName; }
        public void setWorkerName(String workerName) { this.workerName = workerName; }
        public String getEsicIpNumber() { return esicIpNumber; }
        public void setEsicIpNumber(String esicIpNumber) { this.esicIpNumber = esicIpNumber; }
        public String getAadhaarNumber() { return aadhaarNumber; }
        public void setAadhaarNumber(String aadhaarNumber) { this.aadhaarNumber = aadhaarNumber; }
        public String getWorkerPhone() { return workerPhone; }
        public void setWorkerPhone(String workerPhone) { this.workerPhone = workerPhone; }
        public String getWorkerBankDetails() { return workerBankDetails; }
        public void setWorkerBankDetails(String workerBankDetails) { this.workerBankDetails = workerBankDetails; }
        public Long getPolicyId() { return policyId; }
        public void setPolicyId(Long policyId) { this.policyId = policyId; }
        public String getPolicyCode() { return policyCode; }
        public void setPolicyCode(String policyCode) { this.policyCode = policyCode; }
        public String getPolicyTitle() { return policyTitle; }
        public void setPolicyTitle(String policyTitle) { this.policyTitle = policyTitle; }
        public String getPolicyCategory() { return policyCategory; }
        public void setPolicyCategory(String policyCategory) { this.policyCategory = policyCategory; }
        public BigDecimal getClaimAmount() { return claimAmount; }
        public void setClaimAmount(BigDecimal claimAmount) { this.claimAmount = claimAmount; }
        public BigDecimal getApprovedAmount() { return approvedAmount; }
        public void setApprovedAmount(BigDecimal approvedAmount) { this.approvedAmount = approvedAmount; }
        public LocalDate getIncidentDate() { return incidentDate; }
        public void setIncidentDate(LocalDate incidentDate) { this.incidentDate = incidentDate; }
        public String getHospitalOrEmployerName() { return hospitalOrEmployerName; }
        public void setHospitalOrEmployerName(String hospitalOrEmployerName) { this.hospitalOrEmployerName = hospitalOrEmployerName; }
        public String getDiagnosisOrReason() { return diagnosisOrReason; }
        public void setDiagnosisOrReason(String diagnosisOrReason) { this.diagnosisOrReason = diagnosisOrReason; }
        public ClaimStatus getStatus() { return status; }
        public void setStatus(ClaimStatus status) { this.status = status; }
        public Long getAssignedOfficerId() { return assignedOfficerId; }
        public void setAssignedOfficerId(Long assignedOfficerId) { this.assignedOfficerId = assignedOfficerId; }
        public String getAssignedOfficerName() { return assignedOfficerName; }
        public void setAssignedOfficerName(String assignedOfficerName) { this.assignedOfficerName = assignedOfficerName; }
        public String getOfficerRemarks() { return officerRemarks; }
        public void setOfficerRemarks(String officerRemarks) { this.officerRemarks = officerRemarks; }
        public String getAdditionalDocRequested() { return additionalDocRequested; }
        public void setAdditionalDocRequested(String additionalDocRequested) { this.additionalDocRequested = additionalDocRequested; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
        public List<ClaimDocumentDto> getDocuments() { return documents; }
        public void setDocuments(List<ClaimDocumentDto> documents) { this.documents = documents; }
        public List<ClaimStatusHistoryDto> getStatusHistories() { return statusHistories; }
        public void setStatusHistories(List<ClaimStatusHistoryDto> statusHistories) { this.statusHistories = statusHistories; }
    }

    public static class ClaimDocumentDto {
        private Long id;
        private String documentType;
        private String originalFileName;
        private String fileContentType;
        private Long fileSize;
        private String verificationStatus;
        private String verificationRemarks;
        private LocalDateTime uploadedAt;
        private String downloadUrl;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getDocumentType() { return documentType; }
        public void setDocumentType(String documentType) { this.documentType = documentType; }
        public String getOriginalFileName() { return originalFileName; }
        public void setOriginalFileName(String originalFileName) { this.originalFileName = originalFileName; }
        public String getFileContentType() { return fileContentType; }
        public void setFileContentType(String fileContentType) { this.fileContentType = fileContentType; }
        public Long getFileSize() { return fileSize; }
        public void setFileSize(Long fileSize) { this.fileSize = fileSize; }
        public String getVerificationStatus() { return verificationStatus; }
        public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
        public String getVerificationRemarks() { return verificationRemarks; }
        public void setVerificationRemarks(String verificationRemarks) { this.verificationRemarks = verificationRemarks; }
        public LocalDateTime getUploadedAt() { return uploadedAt; }
        public void setUploadedAt(LocalDateTime uploadedAt) { this.uploadedAt = uploadedAt; }
        public String getDownloadUrl() { return downloadUrl; }
        public void setDownloadUrl(String downloadUrl) { this.downloadUrl = downloadUrl; }
    }

    public static class ClaimStatusHistoryDto {
        private Long id;
        private String fromStatus;
        private String toStatus;
        private String remarks;
        private String changedByName;
        private LocalDateTime createdAt;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFromStatus() { return fromStatus; }
        public void setFromStatus(String fromStatus) { this.fromStatus = fromStatus; }
        public String getToStatus() { return toStatus; }
        public void setToStatus(String toStatus) { this.toStatus = toStatus; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
        public String getChangedByName() { return changedByName; }
        public void setChangedByName(String changedByName) { this.changedByName = changedByName; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    }
}
