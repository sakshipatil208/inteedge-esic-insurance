package com.inteedge.insurance.service;

import com.inteedge.insurance.dto.ClaimDto;
import com.inteedge.insurance.entity.*;
import com.inteedge.insurance.exception.BadRequestException;
import com.inteedge.insurance.exception.ResourceNotFoundException;
import com.inteedge.insurance.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class ClaimService {

    @Autowired
    private InsuranceClaimRepository claimRepository;

    @Autowired
    private WorkerRepository workerRepository;

    @Autowired
    private InsurancePolicyRepository policyRepository;

    @Autowired
    private WorkerPolicyRepository workerPolicyRepository;

    @Autowired
    private ClaimDocumentRepository documentRepository;

    @Autowired
    private ClaimStatusHistoryRepository statusHistoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentStorageService storageService;

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public ClaimDto.ClaimResponse submitClaim(
            Long workerId,
            ClaimDto.ClaimCreateRequest req,
            List<MultipartFile> files,
            List<String> docTypes
    ) {
        Worker worker = workerRepository.findById(workerId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker not found with ID: " + workerId));

        InsurancePolicy policy = policyRepository.findById(req.getPolicyId())
                .orElseThrow(() -> new ResourceNotFoundException("Policy not found with ID: " + req.getPolicyId()));

        if (!policy.isActive()) {
            throw new BadRequestException("The selected insurance policy is currently inactive.");
        }

        // Auto-enroll if not already enrolled
        if (!workerPolicyRepository.existsByWorkerIdAndPolicyId(workerId, policy.getId())) {
            WorkerPolicy wp = new WorkerPolicy(worker, policy, LocalDate.now());
            workerPolicyRepository.save(wp);
        }

        // Generate unique claim number: CLM-YYYY-XXXXX
        String year = String.valueOf(LocalDate.now().getYear());
        int randomDigits = 10000 + new Random().nextInt(90000);
        String claimNumber = "CLM-" + year + "-" + randomDigits;
        while (claimRepository.findByClaimNumber(claimNumber).isPresent()) {
            randomDigits = 10000 + new Random().nextInt(90000);
            claimNumber = "CLM-" + year + "-" + randomDigits;
        }

        InsuranceClaim claim = new InsuranceClaim();
        claim.setClaimNumber(claimNumber);
        claim.setWorker(worker);
        claim.setPolicy(policy);
        claim.setClaimAmount(req.getClaimAmount());
        claim.setIncidentDate(req.getIncidentDate());
        claim.setHospitalOrEmployerName(req.getHospitalOrEmployerName().trim());
        claim.setDiagnosisOrReason(req.getDiagnosisOrReason().trim());
        claim.setStatus(ClaimStatus.PENDING);
        claim.setCreatedAt(LocalDateTime.now());
        claim.setUpdatedAt(LocalDateTime.now());

        InsuranceClaim savedClaim = claimRepository.save(claim);

        // Upload and link documents if provided
        if (files != null && !files.isEmpty()) {
            for (int i = 0; i < files.size(); i++) {
                MultipartFile file = files.get(i);
                if (file != null && !file.isEmpty()) {
                    String docType = (docTypes != null && i < docTypes.size()) ? docTypes.get(i) : "Medical Certificate";
                    String storedName = storageService.storeFile(file);

                    ClaimDocument doc = new ClaimDocument(
                            savedClaim,
                            docType,
                            file.getOriginalFilename(),
                            storedName,
                            file.getContentType(),
                            file.getSize()
                    );
                    documentRepository.save(doc);
                }
            }
        }

        // Record initial Claim Status History
        ClaimStatusHistory history = new ClaimStatusHistory(
                savedClaim,
                "NEW",
                ClaimStatus.PENDING.name(),
                "Claim submitted online by " + worker.getUser().getFullName(),
                worker.getUser(),
                worker.getUser().getFullName()
        );
        statusHistoryRepository.save(history);

        // Notify Worker
        notificationService.createNotification(
                worker.getUser(),
                "Claim Submitted Successfully: " + claimNumber,
                "Your insurance claim under " + policy.getTitle() + " has been registered and is pending verification.",
                "CLAIM_UPDATE",
                "/worker/claims/" + savedClaim.getId()
        );

        // Notify active Insurance Officers
        List<User> officers = userRepository.findByRole(Role.ROLE_OFFICER);
        for (User officer : officers) {
            notificationService.createNotification(
                    officer,
                    "New Claim Awaiting Review: " + claimNumber,
                    "Worker " + worker.getUser().getFullName() + " filed a claim for ₹" + req.getClaimAmount() + " under " + policy.getPolicyCode(),
                    "SYSTEM_INFO",
                    "/officer/claims/" + savedClaim.getId()
            );
        }

        return getClaimById(savedClaim.getId());
    }

    public ClaimDto.ClaimResponse getClaimById(Long claimId) {
        InsuranceClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + claimId));
        return mapToClaimResponse(claim);
    }

    public Page<ClaimDto.ClaimResponse> getWorkerClaims(Long workerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return claimRepository.findByWorkerId(workerId, pageable)
                .map(this::mapToClaimResponse);
    }

    public List<ClaimDto.ClaimResponse> getWorkerClaimsList(Long workerId) {
        return claimRepository.findByWorkerIdOrderByCreatedAtDesc(workerId)
                .stream()
                .map(this::mapToClaimResponse)
                .collect(Collectors.toList());
    }

    public Page<ClaimDto.ClaimResponse> getOfficerAssignedClaims(Long officerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return claimRepository.findByAssignedOfficerId(officerId, pageable)
                .map(this::mapToClaimResponse);
    }

    public Page<ClaimDto.ClaimResponse> searchAndFilterClaims(
            ClaimStatus status,
            Long policyId,
            String keyword,
            int page,
            int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return claimRepository.searchAndFilterClaims(status, policyId, keyword, pageable)
                .map(this::mapToClaimResponse);
    }

    @Transactional
    public ClaimDto.ClaimResponse assignOfficer(Long claimId, Long officerId, User currentUser) {
        InsuranceClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + claimId));
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found with ID: " + officerId));

        claim.setAssignedOfficer(officer);
        if (claim.getStatus() == ClaimStatus.PENDING) {
            claim.setStatus(ClaimStatus.UNDER_REVIEW);
        }
        claim.setUpdatedAt(LocalDateTime.now());
        InsuranceClaim saved = claimRepository.save(claim);

        ClaimStatusHistory history = new ClaimStatusHistory(
                saved,
                ClaimStatus.PENDING.name(),
                claim.getStatus().name(),
                "Claim assigned to Insurance Officer " + officer.getFullName(),
                currentUser,
                currentUser.getFullName()
        );
        statusHistoryRepository.save(history);

        notificationService.createNotification(
                officer,
                "Claim Assigned: " + claim.getClaimNumber(),
                "You have been assigned to review claim " + claim.getClaimNumber(),
                "SYSTEM_INFO",
                "/officer/claims/" + claim.getId()
        );

        return mapToClaimResponse(saved);
    }

    @Transactional
    public ClaimDto.ClaimResponse updateClaimStatus(Long claimId, ClaimDto.ClaimStatusUpdateRequest req, User currentUser) {
        InsuranceClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + claimId));

        ClaimStatus oldStatus = claim.getStatus();
        ClaimStatus newStatus = req.getStatus();

        claim.setStatus(newStatus);
        if (req.getOfficerRemarks() != null) {
            claim.setOfficerRemarks(req.getOfficerRemarks().trim());
        }
        if (req.getAdditionalDocRequested() != null) {
            claim.setAdditionalDocRequested(req.getAdditionalDocRequested().trim());
        }
        if (newStatus == ClaimStatus.APPROVED || newStatus == ClaimStatus.DISBURSED) {
            claim.setApprovedAmount(req.getApprovedAmount() != null ? req.getApprovedAmount() : claim.getClaimAmount());
        }

        // If not assigned yet and updated by an officer, assign to current officer
        if (claim.getAssignedOfficer() == null && currentUser.getRole() == Role.ROLE_OFFICER) {
            claim.setAssignedOfficer(currentUser);
        }

        claim.setUpdatedAt(LocalDateTime.now());
        InsuranceClaim saved = claimRepository.save(claim);

        // Record Status History
        String remarks = (req.getOfficerRemarks() != null && !req.getOfficerRemarks().isEmpty())
                ? req.getOfficerRemarks()
                : "Status transitioned from " + oldStatus + " to " + newStatus;

        ClaimStatusHistory history = new ClaimStatusHistory(
                saved,
                oldStatus.name(),
                newStatus.name(),
                remarks,
                currentUser,
                currentUser.getFullName()
        );
        statusHistoryRepository.save(history);

        // Create Real-time Notification for the Worker
        String notifTitle = "Claim " + claim.getClaimNumber() + " Updated: " + newStatus;
        String notifMsg;
        switch (newStatus) {
            case APPROVED:
                notifMsg = "Your claim for ₹" + saved.getApprovedAmount() + " has been approved by " + currentUser.getFullName() + ". Payment processing has been initiated.";
                break;
            case REJECTED:
                notifMsg = "Your claim has been rejected. Reason: " + (req.getOfficerRemarks() != null ? req.getOfficerRemarks() : "Criteria not met.");
                break;
            case DOCS_REQUIRED:
                notifMsg = "Additional documentation is required for your claim: " + (req.getAdditionalDocRequested() != null ? req.getAdditionalDocRequested() : "Please review officer notes.");
                break;
            case DOCS_VERIFIED:
                notifMsg = "Submitted documents have been verified successfully. Under final sanction approval.";
                break;
            case DISBURSED:
                notifMsg = "Sanctioned amount of ₹" + saved.getApprovedAmount() + " has been disbursed to your registered bank account.";
                break;
            default:
                notifMsg = "Claim status changed to " + newStatus + ". Officer notes: " + (req.getOfficerRemarks() != null ? req.getOfficerRemarks() : "None");
                break;
        }

        notificationService.createNotification(
                saved.getWorker().getUser(),
                notifTitle,
                notifMsg,
                "CLAIM_UPDATE",
                "/worker/claims/" + saved.getId()
        );

        return mapToClaimResponse(saved);
    }

    @Transactional
    public void uploadAdditionalDocument(Long claimId, MultipartFile file, String docType) {
        InsuranceClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + claimId));

        String storedName = storageService.storeFile(file);
        ClaimDocument doc = new ClaimDocument(
                claim,
                docType != null ? docType : "Supplementary Document",
                file.getOriginalFilename(),
                storedName,
                file.getContentType(),
                file.getSize()
        );
        documentRepository.save(doc);

        // If claim was waiting for docs, transition back to UNDER_REVIEW
        if (claim.getStatus() == ClaimStatus.DOCS_REQUIRED) {
            claim.setStatus(ClaimStatus.UNDER_REVIEW);
            claimRepository.save(claim);

            ClaimStatusHistory history = new ClaimStatusHistory(
                    claim,
                    ClaimStatus.DOCS_REQUIRED.name(),
                    ClaimStatus.UNDER_REVIEW.name(),
                    "Worker uploaded requested supplementary document: " + file.getOriginalFilename(),
                    claim.getWorker().getUser(),
                    claim.getWorker().getUser().getFullName()
            );
            statusHistoryRepository.save(history);

            if (claim.getAssignedOfficer() != null) {
                notificationService.createNotification(
                        claim.getAssignedOfficer(),
                        "Document Uploaded: " + claim.getClaimNumber(),
                        "Worker " + claim.getWorker().getUser().getFullName() + " submitted requested document for claim " + claim.getClaimNumber(),
                        "SYSTEM_INFO",
                        "/officer/claims/" + claim.getId()
                );
            }
        }
    }

    @Transactional
    public void verifyDocument(Long docId, String status, String remarks) {
        ClaimDocument doc = documentRepository.findById(docId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with ID: " + docId));
        doc.setVerificationStatus(status);
        doc.setVerificationRemarks(remarks);
        documentRepository.save(doc);
    }

    @Transactional
    public ClaimDto.ClaimResponse addClaimRemark(Long claimId, String remarks, User currentUser) {
        if (remarks == null || remarks.trim().isEmpty()) {
            throw new BadRequestException("Remark message cannot be empty.");
        }
        InsuranceClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + claimId));

        if (currentUser.getRole() == Role.ROLE_WORKER && !claim.getWorker().getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only comment on your own claims.");
        }

        String trimmed = remarks.trim();
        ClaimStatusHistory history = new ClaimStatusHistory(
                claim,
                claim.getStatus().name(),
                claim.getStatus().name(),
                trimmed,
                currentUser,
                currentUser.getFullName()
        );
        statusHistoryRepository.save(history);

        if (currentUser.getRole() == Role.ROLE_OFFICER || currentUser.getRole() == Role.ROLE_ADMIN) {
            claim.setOfficerRemarks(trimmed);
            claim.setUpdatedAt(LocalDateTime.now());
            claimRepository.save(claim);

            notificationService.createNotification(
                    claim.getWorker().getUser(),
                    "New Remark on Claim " + claim.getClaimNumber(),
                    currentUser.getFullName() + ": " + trimmed,
                    "CLAIM_UPDATE",
                    "/worker/claims/" + claim.getId()
            );
        } else if (claim.getAssignedOfficer() != null) {
            notificationService.createNotification(
                    claim.getAssignedOfficer(),
                    "Worker Reply on Claim " + claim.getClaimNumber(),
                    currentUser.getFullName() + ": " + trimmed,
                    "SYSTEM_INFO",
                    "/officer/claims/" + claim.getId()
            );
        }

        return mapToClaimResponse(claim);
    }

    private ClaimDto.ClaimResponse mapToClaimResponse(InsuranceClaim claim) {
        ClaimDto.ClaimResponse dto = new ClaimDto.ClaimResponse();
        dto.setId(claim.getId());
        dto.setClaimNumber(claim.getClaimNumber());

        Worker worker = claim.getWorker();
        if (worker != null) {
            dto.setWorkerId(worker.getId());
            dto.setWorkerName(worker.getUser() != null ? worker.getUser().getFullName() : "Unknown");
            dto.setEsicIpNumber(worker.getEsicIpNumber());
            dto.setAadhaarNumber(worker.getAadhaarNumber());
            dto.setWorkerPhone(worker.getUser() != null ? worker.getUser().getPhone() : "");
            dto.setWorkerBankDetails(worker.getBankName() + " (A/c: " + worker.getBankAccountNo() + ", IFSC: " + worker.getBankIfsc() + ")");
        }

        InsurancePolicy policy = claim.getPolicy();
        if (policy != null) {
            dto.setPolicyId(policy.getId());
            dto.setPolicyCode(policy.getPolicyCode());
            dto.setPolicyTitle(policy.getTitle());
            dto.setPolicyCategory(policy.getCategory());
        }

        dto.setClaimAmount(claim.getClaimAmount());
        dto.setApprovedAmount(claim.getApprovedAmount());
        dto.setIncidentDate(claim.getIncidentDate());
        dto.setHospitalOrEmployerName(claim.getHospitalOrEmployerName());
        dto.setDiagnosisOrReason(claim.getDiagnosisOrReason());
        dto.setStatus(claim.getStatus());

        if (claim.getAssignedOfficer() != null) {
            dto.setAssignedOfficerId(claim.getAssignedOfficer().getId());
            dto.setAssignedOfficerName(claim.getAssignedOfficer().getFullName());
        }

        dto.setOfficerRemarks(claim.getOfficerRemarks());
        dto.setAdditionalDocRequested(claim.getAdditionalDocRequested());
        dto.setCreatedAt(claim.getCreatedAt());
        dto.setUpdatedAt(claim.getUpdatedAt());

        // Documents
        List<ClaimDocument> docs = documentRepository.findByClaimId(claim.getId());
        List<ClaimDto.ClaimDocumentDto> docDtos = docs.stream().map(d -> {
            ClaimDto.ClaimDocumentDto dd = new ClaimDto.ClaimDocumentDto();
            dd.setId(d.getId());
            dd.setDocumentType(d.getDocumentType());
            dd.setOriginalFileName(d.getOriginalFileName());
            dd.setFileContentType(d.getFileContentType());
            dd.setFileSize(d.getFileSize());
            dd.setVerificationStatus(d.getVerificationStatus());
            dd.setVerificationRemarks(d.getVerificationRemarks());
            dd.setUploadedAt(d.getUploadedAt());
            dd.setDownloadUrl("/api/documents/download/" + d.getStoredFileName());
            return dd;
        }).collect(Collectors.toList());
        dto.setDocuments(docDtos);

        // Status History
        List<ClaimStatusHistory> histories = statusHistoryRepository.findByClaimIdOrderByCreatedAtAsc(claim.getId());
        List<ClaimDto.ClaimStatusHistoryDto> historyDtos = histories.stream().map(h -> {
            ClaimDto.ClaimStatusHistoryDto hd = new ClaimDto.ClaimStatusHistoryDto();
            hd.setId(h.getId());
            hd.setFromStatus(h.getFromStatus());
            hd.setToStatus(h.getToStatus());
            hd.setRemarks(h.getRemarks());
            hd.setChangedByName(h.getChangedByName());
            hd.setCreatedAt(h.getCreatedAt());
            return hd;
        }).collect(Collectors.toList());
        dto.setStatusHistories(historyDtos);

        return dto;
    }
}
