package com.inteedge.insurance.service;

import com.inteedge.insurance.dto.PolicyDto;
import com.inteedge.insurance.entity.InsurancePolicy;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.entity.WorkerPolicy;
import com.inteedge.insurance.exception.BadRequestException;
import com.inteedge.insurance.exception.ResourceNotFoundException;
import com.inteedge.insurance.repository.InsurancePolicyRepository;
import com.inteedge.insurance.repository.WorkerPolicyRepository;
import com.inteedge.insurance.repository.WorkerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PolicyService {

    @Autowired
    private InsurancePolicyRepository policyRepository;

    @Autowired
    private WorkerPolicyRepository workerPolicyRepository;

    @Autowired
    private WorkerRepository workerRepository;

    public List<PolicyDto.PolicyResponse> getAllPolicies(Long workerId) {
        List<InsurancePolicy> policies = policyRepository.findAll();
        return policies.stream()
                .map(p -> mapToResponse(p, workerId))
                .collect(Collectors.toList());
    }

    public List<PolicyDto.PolicyResponse> getActivePolicies(Long workerId) {
        List<InsurancePolicy> policies = policyRepository.findByActiveTrue();
        return policies.stream()
                .map(p -> mapToResponse(p, workerId))
                .collect(Collectors.toList());
    }

    public PolicyDto.PolicyResponse getPolicyById(Long id, Long workerId) {
        InsurancePolicy policy = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance policy not found with ID: " + id));
        return mapToResponse(policy, workerId);
    }

    @Transactional
    public PolicyDto.PolicyResponse createPolicy(PolicyDto.PolicyRequest req) {
        if (policyRepository.existsByPolicyCode(req.getPolicyCode().trim().toUpperCase())) {
            throw new BadRequestException("A policy with code " + req.getPolicyCode() + " already exists.");
        }

        InsurancePolicy policy = new InsurancePolicy();
        policy.setPolicyCode(req.getPolicyCode().trim().toUpperCase());
        policy.setTitle(req.getTitle().trim());
        policy.setCategory(req.getCategory().trim());
        policy.setDescription(req.getDescription().trim());
        policy.setMaxCoverageAmount(req.getMaxCoverageAmount());
        policy.setWagePercentage(req.getWagePercentage());
        policy.setMinContributionMonths(req.getMinContributionMonths());
        policy.setEligibilityCriteria(req.getEligibilityCriteria().trim());
        policy.setRequiredDocuments(req.getRequiredDocuments().trim());
        policy.setIcon(req.getIcon() != null ? req.getIcon() : "Shield");
        policy.setActive(req.isActive());

        InsurancePolicy saved = policyRepository.save(policy);
        return mapToResponse(saved, null);
    }

    @Transactional
    public PolicyDto.PolicyResponse updatePolicy(Long id, PolicyDto.PolicyRequest req) {
        InsurancePolicy policy = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Insurance policy not found with ID: " + id));

        policy.setTitle(req.getTitle().trim());
        policy.setCategory(req.getCategory().trim());
        policy.setDescription(req.getDescription().trim());
        policy.setMaxCoverageAmount(req.getMaxCoverageAmount());
        policy.setWagePercentage(req.getWagePercentage());
        policy.setMinContributionMonths(req.getMinContributionMonths());
        policy.setEligibilityCriteria(req.getEligibilityCriteria().trim());
        policy.setRequiredDocuments(req.getRequiredDocuments().trim());
        if (req.getIcon() != null) policy.setIcon(req.getIcon());
        policy.setActive(req.isActive());

        InsurancePolicy saved = policyRepository.save(policy);
        return mapToResponse(saved, null);
    }

    @Transactional
    public boolean togglePolicyStatus(Long id) {
        InsurancePolicy policy = policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Policy not found with ID: " + id));
        boolean newStatus = !policy.isActive();
        policy.setActive(newStatus);
        policyRepository.save(policy);
        return newStatus;
    }

    @Transactional
    public void enrollWorkerInPolicy(Long workerId, Long policyId) {
        Worker worker = workerRepository.findById(workerId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker not found with ID: " + workerId));
        InsurancePolicy policy = policyRepository.findById(policyId)
                .orElseThrow(() -> new ResourceNotFoundException("Policy not found with ID: " + policyId));

        if (!workerPolicyRepository.existsByWorkerIdAndPolicyId(workerId, policyId)) {
            WorkerPolicy wp = new WorkerPolicy(worker, policy, LocalDate.now());
            workerPolicyRepository.save(wp);
        }
    }

    private PolicyDto.PolicyResponse mapToResponse(InsurancePolicy policy, Long workerId) {
        PolicyDto.PolicyResponse dto = new PolicyDto.PolicyResponse();
        dto.setId(policy.getId());
        dto.setPolicyCode(policy.getPolicyCode());
        dto.setTitle(policy.getTitle());
        dto.setCategory(policy.getCategory());
        dto.setDescription(policy.getDescription());
        dto.setMaxCoverageAmount(policy.getMaxCoverageAmount());
        dto.setWagePercentage(policy.getWagePercentage());
        dto.setMinContributionMonths(policy.getMinContributionMonths());
        dto.setEligibilityCriteria(policy.getEligibilityCriteria());
        dto.setRequiredDocuments(policy.getRequiredDocuments());
        dto.setIcon(policy.getIcon());
        dto.setActive(policy.isActive());
        dto.setCreatedAt(policy.getCreatedAt());

        if (workerId != null) {
            boolean enrolled = workerPolicyRepository.existsByWorkerIdAndPolicyId(workerId, policy.getId());
            dto.setEnrolled(enrolled);
        } else {
            dto.setEnrolled(false);
        }

        return dto;
    }
}
