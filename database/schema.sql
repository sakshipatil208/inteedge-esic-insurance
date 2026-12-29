-- =============================================================================
-- InteEdge – Insurance Management System for ESIC Workers
-- Relational Database Schema (MySQL 8.0+ Compatible)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `inteedge_db` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `inteedge_db`;

-- Drop tables in reverse foreign key order for clean recreation
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `claim_status_history`;
DROP TABLE IF EXISTS `claim_documents`;
DROP TABLE IF EXISTS `insurance_claims`;
DROP TABLE IF EXISTS `worker_policies`;
DROP TABLE IF EXISTS `insurance_policies`;
DROP TABLE IF EXISTS `workers`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. Users Table (Core authentication & role-based access control)
-- -----------------------------------------------------------------------------
CREATE TABLE `users` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(150) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(20) DEFAULT NULL,
    `role` VARCHAR(30) NOT NULL, -- ROLE_WORKER, ROLE_ADMIN, ROLE_OFFICER
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_users_email` (`email`),
    INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. Workers Table (ESIC Insured Person / Worker profile)
-- -----------------------------------------------------------------------------
CREATE TABLE `workers` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL UNIQUE,
    `esic_ip_number` VARCHAR(30) NOT NULL UNIQUE, -- E.g. ESIC-IP-1029384756
    `aadhaar_number` VARCHAR(20) NOT NULL UNIQUE, -- Masked / E.g. 4521-8890-1234
    `date_of_birth` DATE NOT NULL,
    `gender` VARCHAR(20) NOT NULL DEFAULT 'Male', -- Male, Female, Other
    `employer_name` VARCHAR(200) NOT NULL,
    `establishment_code` VARCHAR(50) NOT NULL,
    `monthly_wage` DECIMAL(12, 2) NOT NULL DEFAULT 18500.00,
    `address` TEXT NOT NULL,
    `state` VARCHAR(100) NOT NULL,
    `district` VARCHAR(100) NOT NULL,
    `pincode` VARCHAR(10) NOT NULL,
    `bank_name` VARCHAR(100) NOT NULL,
    `bank_account_no` VARCHAR(50) NOT NULL,
    `bank_ifsc` VARCHAR(20) NOT NULL,
    `branch_name` VARCHAR(100) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_worker_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_workers_ip_no` (`esic_ip_number`),
    INDEX `idx_workers_aadhaar` (`aadhaar_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. Insurance Policies Table (ESIC statutory statutory benefit schemes)
-- -----------------------------------------------------------------------------
CREATE TABLE `insurance_policies` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `policy_code` VARCHAR(50) NOT NULL UNIQUE, -- ESIC-MED-01, ESIC-MAT-02, etc.
    `title` VARCHAR(200) NOT NULL,
    `category` VARCHAR(100) NOT NULL, -- Medical, Sickness, Maternity, Disablement, Unemployment, Dependants, Funeral
    `description` TEXT NOT NULL,
    `max_coverage_amount` DECIMAL(12, 2) NOT NULL,
    `wage_percentage` DECIMAL(5, 2) NOT NULL DEFAULT 70.00,
    `min_contribution_months` INT NOT NULL DEFAULT 6,
    `eligibility_criteria` TEXT NOT NULL,
    `required_documents` TEXT NOT NULL,
    `icon` VARCHAR(50) DEFAULT 'Shield',
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    INDEX `idx_policy_code` (`policy_code`),
    INDEX `idx_policy_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. Worker Policies Table (Policy enrollments per worker)
-- -----------------------------------------------------------------------------
CREATE TABLE `worker_policies` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `worker_id` BIGINT NOT NULL,
    `policy_id` BIGINT NOT NULL,
    `enrollment_date` DATE NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, SUSPENDED, EXPIRED
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_worker_policy` (`worker_id`, `policy_id`),
    CONSTRAINT `fk_wp_worker` FOREIGN KEY (`worker_id`) REFERENCES `workers` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_wp_policy` FOREIGN KEY (`policy_id`) REFERENCES `insurance_policies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. Insurance Claims Table (Claim submissions & lifecycle)
-- -----------------------------------------------------------------------------
CREATE TABLE `insurance_claims` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `claim_number` VARCHAR(50) NOT NULL UNIQUE, -- CLM-2026-XXXXX
    `worker_id` BIGINT NOT NULL,
    `policy_id` BIGINT NOT NULL,
    `claim_amount` DECIMAL(12, 2) NOT NULL,
    `approved_amount` DECIMAL(12, 2) DEFAULT NULL,
    `incident_date` DATE NOT NULL,
    `hospital_or_employer_name` VARCHAR(200) NOT NULL,
    `diagnosis_or_reason` TEXT NOT NULL,
    `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- PENDING, UNDER_REVIEW, DOCS_VERIFIED, DOCS_REQUIRED, APPROVED, REJECTED, DISBURSED
    `assigned_officer_id` BIGINT DEFAULT NULL,
    `officer_remarks` TEXT DEFAULT NULL,
    `additional_doc_requested` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_claim_worker` FOREIGN KEY (`worker_id`) REFERENCES `workers` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_claim_policy` FOREIGN KEY (`policy_id`) REFERENCES `insurance_policies` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_claim_officer` FOREIGN KEY (`assigned_officer_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
    INDEX `idx_claim_number` (`claim_number`),
    INDEX `idx_claim_status` (`status`),
    INDEX `idx_claim_worker` (`worker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. Claim Documents Table (Uploaded verification files)
-- -----------------------------------------------------------------------------
CREATE TABLE `claim_documents` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `claim_id` BIGINT NOT NULL,
    `document_type` VARCHAR(100) NOT NULL, -- Medical Certificate, Discharge Summary, Wage Slip, etc.
    `original_file_name` VARCHAR(255) NOT NULL,
    `stored_file_name` VARCHAR(255) NOT NULL,
    `file_content_type` VARCHAR(100) DEFAULT 'application/pdf',
    `file_size` BIGINT DEFAULT 0,
    `verification_status` VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- PENDING, VERIFIED, REJECTED
    `verification_remarks` TEXT DEFAULT NULL,
    `uploaded_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_doc_claim` FOREIGN KEY (`claim_id`) REFERENCES `insurance_claims` (`id`) ON DELETE CASCADE,
    INDEX `idx_doc_claim` (`claim_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. Claim Status History Table (Audit trail & officer remarks)
-- -----------------------------------------------------------------------------
CREATE TABLE `claim_status_history` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `claim_id` BIGINT NOT NULL,
    `from_status` VARCHAR(30) DEFAULT NULL,
    `to_status` VARCHAR(30) NOT NULL,
    `remarks` TEXT DEFAULT NULL,
    `changed_by_user_id` BIGINT DEFAULT NULL,
    `changed_by_name` VARCHAR(150) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_csh_claim` FOREIGN KEY (`claim_id`) REFERENCES `insurance_claims` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_csh_user` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
    INDEX `idx_csh_claim` (`claim_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. Notifications Table (Real-time updates for workers & staff)
-- -----------------------------------------------------------------------------
CREATE TABLE `notifications` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `type` VARCHAR(50) NOT NULL DEFAULT 'CLAIM_UPDATE', -- CLAIM_UPDATE, POLICY_ALERT, SYSTEM_INFO
    `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
    `link` VARCHAR(255) DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_notif_user` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
