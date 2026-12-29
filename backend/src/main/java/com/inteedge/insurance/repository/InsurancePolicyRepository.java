package com.inteedge.insurance.repository;

import com.inteedge.insurance.entity.InsurancePolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InsurancePolicyRepository extends JpaRepository<InsurancePolicy, Long> {
    Optional<InsurancePolicy> findByPolicyCode(String policyCode);
    boolean existsByPolicyCode(String policyCode);
    List<InsurancePolicy> findByActiveTrue();
    List<InsurancePolicy> findByCategory(String category);
}
