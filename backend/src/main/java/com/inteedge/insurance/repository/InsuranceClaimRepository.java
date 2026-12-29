package com.inteedge.insurance.repository;

import com.inteedge.insurance.entity.ClaimStatus;
import com.inteedge.insurance.entity.InsuranceClaim;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InsuranceClaimRepository extends JpaRepository<InsuranceClaim, Long> {

    Optional<InsuranceClaim> findByClaimNumber(String claimNumber);

    Page<InsuranceClaim> findByWorkerId(Long workerId, Pageable pageable);

    List<InsuranceClaim> findByWorkerIdOrderByCreatedAtDesc(Long workerId);

    Page<InsuranceClaim> findByAssignedOfficerId(Long officerId, Pageable pageable);

    List<InsuranceClaim> findByAssignedOfficerIdOrderByCreatedAtDesc(Long officerId);

    Page<InsuranceClaim> findByStatus(ClaimStatus status, Pageable pageable);

    long countByStatus(ClaimStatus status);

    long countByWorkerId(Long workerId);

    long countByWorkerIdAndStatus(Long workerId, ClaimStatus status);

    @Query("SELECT COUNT(c) FROM InsuranceClaim c WHERE c.worker.id = :workerId AND c.status IN ('PENDING', 'UNDER_REVIEW', 'DOCS_VERIFIED', 'DOCS_REQUIRED')")
    long countActiveClaimsByWorkerId(@Param("workerId") Long workerId);

    @Query("SELECT COUNT(c) FROM InsuranceClaim c WHERE c.status IN ('PENDING', 'UNDER_REVIEW', 'DOCS_VERIFIED', 'DOCS_REQUIRED')")
    long countTotalActiveClaims();

    @Query("SELECT COALESCE(SUM(c.approvedAmount), 0) FROM InsuranceClaim c WHERE c.status IN ('APPROVED', 'DISBURSED')")
    BigDecimal sumTotalDisbursedAmount();

    @Query("SELECT COALESCE(SUM(c.claimAmount), 0) FROM InsuranceClaim c")
    BigDecimal sumTotalClaimedAmount();

    @Query("SELECT c FROM InsuranceClaim c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:policyId IS NULL OR c.policy.id = :policyId) AND " +
           "(:keyword IS NULL OR LOWER(c.claimNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(c.worker.user.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           " LOWER(c.worker.esicIpNumber) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<InsuranceClaim> searchAndFilterClaims(
            @Param("status") ClaimStatus status,
            @Param("policyId") Long policyId,
            @Param("keyword") String keyword,
            Pageable pageable);
}
