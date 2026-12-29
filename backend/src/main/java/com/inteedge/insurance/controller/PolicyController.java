package com.inteedge.insurance.controller;

import com.inteedge.insurance.dto.PolicyDto;
import com.inteedge.insurance.entity.Role;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.repository.WorkerRepository;
import com.inteedge.insurance.service.PolicyService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/policies")
public class PolicyController {

    @Autowired
    private PolicyService policyService;

    @Autowired
    private WorkerRepository workerRepository;

    @GetMapping
    public ResponseEntity<List<PolicyDto.PolicyResponse>> getAllPolicies(@AuthenticationPrincipal User user) {
        Long workerId = null;
        if (user != null && user.getRole() == Role.ROLE_WORKER) {
            Optional<Worker> w = workerRepository.findByUserId(user.getId());
            if (w.isPresent()) workerId = w.get().getId();
        }
        List<PolicyDto.PolicyResponse> policies = policyService.getAllPolicies(workerId);
        return ResponseEntity.ok(policies);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PolicyDto.PolicyResponse> getPolicyById(
            @PathVariable Long id,
            @AuthenticationPrincipal User user
    ) {
        Long workerId = null;
        if (user != null && user.getRole() == Role.ROLE_WORKER) {
            Optional<Worker> w = workerRepository.findByUserId(user.getId());
            if (w.isPresent()) workerId = w.get().getId();
        }
        PolicyDto.PolicyResponse policy = policyService.getPolicyById(id, workerId);
        return ResponseEntity.ok(policy);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PolicyDto.PolicyResponse> createPolicy(@Valid @RequestBody PolicyDto.PolicyRequest request) {
        PolicyDto.PolicyResponse created = policyService.createPolicy(request);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PolicyDto.PolicyResponse> updatePolicy(
            @PathVariable Long id,
            @Valid @RequestBody PolicyDto.PolicyRequest request
    ) {
        PolicyDto.PolicyResponse updated = policyService.updatePolicy(id, request);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Boolean> togglePolicyStatus(@PathVariable Long id) {
        boolean newStatus = policyService.togglePolicyStatus(id);
        return ResponseEntity.ok(newStatus);
    }

    @PostMapping("/{id}/enroll")
    @PreAuthorize("hasRole('WORKER')")
    public ResponseEntity<String> enrollWorker(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Worker worker = workerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Worker profile not found"));
        policyService.enrollWorkerInPolicy(worker.getId(), id);
        return ResponseEntity.ok("Successfully enrolled in policy.");
    }
}
