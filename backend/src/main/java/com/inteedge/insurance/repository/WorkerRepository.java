package com.inteedge.insurance.repository;

import com.inteedge.insurance.entity.Worker;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WorkerRepository extends JpaRepository<Worker, Long> {
    Optional<Worker> findByUserId(Long userId);
    Optional<Worker> findByEsicIpNumber(String esicIpNumber);
    Optional<Worker> findByAadhaarNumber(String aadhaarNumber);
    boolean existsByEsicIpNumber(String esicIpNumber);
    boolean existsByAadhaarNumber(String aadhaarNumber);

    @Query("SELECT w FROM Worker w WHERE " +
           "LOWER(w.user.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(w.esicIpNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(w.aadhaarNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(w.employerName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(w.user.email) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Worker> searchWorkers(@Param("keyword") String keyword, Pageable pageable);
}
