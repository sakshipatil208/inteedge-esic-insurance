package com.inteedge.insurance.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.inteedge.insurance.dto.ClaimDto;
import com.inteedge.insurance.entity.ClaimStatus;
import com.inteedge.insurance.entity.Role;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.exception.BadRequestException;
import com.inteedge.insurance.repository.WorkerRepository;
import com.inteedge.insurance.service.ClaimService;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    @Autowired
    private ClaimService claimService;

    @Autowired
    private WorkerRepository workerRepository;

    @Autowired
    private Validator validator;

    @PostMapping(value = "/submit", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    @PreAuthorize("hasRole('WORKER')")
    public ResponseEntity<ClaimDto.ClaimResponse> submitClaim(
            @RequestParam("claimData") String claimDataJson,
            @RequestParam(value = "files", required = false) List<MultipartFile> files,
            @RequestParam(value = "docTypes", required = false) List<String> docTypes,
            @AuthenticationPrincipal User user
    ) {
        Worker worker = workerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Worker record not linked to current user"));

        ClaimDto.ClaimCreateRequest request;
        try {
            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule());
            request = mapper.readValue(claimDataJson, ClaimDto.ClaimCreateRequest.class);
        } catch (Exception e) {
            throw new BadRequestException("Invalid claim data JSON format: " + e.getMessage());
        }

        Set<ConstraintViolation<ClaimDto.ClaimCreateRequest>> violations = validator.validate(request);
        if (!violations.isEmpty()) {
            String msg = violations.stream()
                    .map(ConstraintViolation::getMessage)
                    .collect(Collectors.joining("; "));
            throw new BadRequestException(msg);
        }

        ClaimDto.ClaimResponse response = claimService.submitClaim(worker.getId(), request, files, docTypes);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClaimDto.ClaimResponse> getClaimById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        ClaimDto.ClaimResponse response = claimService.getClaimById(id);
        if (user.getRole() == Role.ROLE_WORKER) {
            Worker worker = workerRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new BadRequestException("Worker record not linked to user"));
            if (!response.getWorkerId().equals(worker.getId())) {
                throw new BadRequestException("You are not authorized to view this claim.");
            }
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-claims")
    @PreAuthorize("hasRole('WORKER')")
    public ResponseEntity<Page<ClaimDto.ClaimResponse>> getMyClaims(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Worker worker = workerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Worker record not linked to user"));
        Page<ClaimDto.ClaimResponse> claims = claimService.getWorkerClaims(worker.getId(), page, size);
        return ResponseEntity.ok(claims);
    }

    @GetMapping("/officer/assigned")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<Page<ClaimDto.ClaimResponse>> getOfficerClaims(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<ClaimDto.ClaimResponse> claims = claimService.getOfficerAssignedClaims(user.getId(), page, size);
        return ResponseEntity.ok(claims);
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'OFFICER')")
    public ResponseEntity<Page<ClaimDto.ClaimResponse>> getAllClaims(
            @RequestParam(required = false) ClaimStatus status,
            @RequestParam(required = false) Long policyId,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<ClaimDto.ClaimResponse> claims = claimService.searchAndFilterClaims(status, policyId, keyword, page, size);
        return ResponseEntity.ok(claims);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<ClaimDto.ClaimResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ClaimDto.ClaimStatusUpdateRequest request,
            @AuthenticationPrincipal User user
    ) {
        ClaimDto.ClaimResponse response = claimService.updateClaimStatus(id, request, user);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<ClaimDto.ClaimResponse> assignOfficer(
            @PathVariable Long id,
            @RequestParam Long officerId,
            @AuthenticationPrincipal User user
    ) {
        ClaimDto.ClaimResponse response = claimService.assignOfficer(id, officerId, user);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/remarks")
    public ResponseEntity<ClaimDto.ClaimResponse> addRemark(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload,
            @AuthenticationPrincipal User user
    ) {
        String remarks = payload.get("remarks");
        ClaimDto.ClaimResponse response = claimService.addClaimRemark(id, remarks, user);
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/{id}/documents", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<String> uploadAdditionalDoc(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "docType", defaultValue = "Supplementary Document") String docType,
            @AuthenticationPrincipal User user
    ) {
        ClaimDto.ClaimResponse existing = claimService.getClaimById(id);
        if (user.getRole() == Role.ROLE_WORKER) {
            Worker worker = workerRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new BadRequestException("Worker record not linked to user"));
            if (!existing.getWorkerId().equals(worker.getId())) {
                throw new BadRequestException("You can only upload documents to your own claims.");
            }
        }
        claimService.uploadAdditionalDocument(id, file, docType);
        return ResponseEntity.ok("Document uploaded successfully.");
    }
}
