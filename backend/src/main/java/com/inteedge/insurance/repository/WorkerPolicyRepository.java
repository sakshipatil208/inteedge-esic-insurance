package com.inteedge.insurance.repository;

import com.inteedge.insurance.entity.WorkerPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkerPolicyRepository extends JpaRepository<WorkerPolicy, Long> {
    List<WorkerPolicy> findByWorkerId(Long workerId);
    Optional<WorkerPolicy> findByWorkerIdAndPolicyId(Long workerId, Long policyId);
    boolean existsByWorkerIdAndPolicyId(Long workerId, Long policyId);
    long countByWorkerId(Long workerId);
}
