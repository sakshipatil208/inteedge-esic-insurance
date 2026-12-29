package com.inteedge.insurance.config;

import com.inteedge.insurance.entity.*;
import com.inteedge.insurance.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WorkerRepository workerRepository;

    @Autowired
    private InsurancePolicyRepository policyRepository;

    @Autowired
    private WorkerPolicyRepository workerPolicyRepository;

    @Autowired
    private InsuranceClaimRepository claimRepository;

    @Autowired
    private ClaimDocumentRepository documentRepository;

    @Autowired
    private ClaimStatusHistoryRepository statusHistoryRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() > 0) {
            log.info("Database already contains data. Skipping initial seeding.");
            return;
        }

        log.info("Seeding initial ESIC insurance data...");

        // 1. Create Users
        User admin = new User("admin@inteedge.gov.in", passwordEncoder.encode("admin123"), "Dr. Rajeshwar Rao (Joint Director)", "+91-9811002233", Role.ROLE_ADMIN);
        User officerVerma = new User("officer.verma@esic.gov.in", passwordEncoder.encode("officer123"), "Kavita Verma (Claims Officer)", "+91-9877112244", Role.ROLE_OFFICER);
        User officerSharma = new User("officer.sharma@esic.gov.in", passwordEncoder.encode("officer123"), "Sunil Sharma (Branch Officer)", "+91-9877334455", Role.ROLE_OFFICER);

        User workerUser1 = new User("ramesh.kumar@worker.in", passwordEncoder.encode("worker123"), "Ramesh Kumar", "+91-9812345678", Role.ROLE_WORKER);
        User workerUser2 = new User("priya.sharma@worker.in", passwordEncoder.encode("worker123"), "Priya Sharma", "+91-9823456789", Role.ROLE_WORKER);
        User workerUser3 = new User("suresh.patel@worker.in", passwordEncoder.encode("worker123"), "Suresh Patel", "+91-9834567890", Role.ROLE_WORKER);
        User workerUser4 = new User("anita.devi@worker.in", passwordEncoder.encode("worker123"), "Anita Devi", "+91-9845678901", Role.ROLE_WORKER);

        userRepository.saveAll(List.of(admin, officerVerma, officerSharma, workerUser1, workerUser2, workerUser3, workerUser4));

        // 2. Create Workers
        Worker w1 = new Worker();
        w1.setUser(workerUser1);
        w1.setEsicIpNumber("1102938475");
        w1.setAadhaarNumber("4521-8890-1234");
        w1.setDateOfBirth(LocalDate.of(1989, 6, 15));
        w1.setGender("Male");
        w1.setEmployerName("Tata Steel Processing Ltd");
        w1.setEstablishmentCode("MH-PUN-0029384-000");
        w1.setMonthlyWage(new BigDecimal("21500.00"));
        w1.setAddress("Flat 304, Shanti Nagar, Chinchwad");
        w1.setState("Maharashtra");
        w1.setDistrict("Pune");
        w1.setPincode("411019");
        w1.setBankName("State Bank of India");
        w1.setBankAccountNo("30492817263");
        w1.setBankIfsc("SBIN0001452");
        w1.setBranchName("Chinchwad Station");

        Worker w2 = new Worker();
        w2.setUser(workerUser2);
        w2.setEsicIpNumber("1108273645");
        w2.setAadhaarNumber("7812-3344-9021");
        w2.setDateOfBirth(LocalDate.of(1993, 11, 20));
        w2.setGender("Female");
        w2.setEmployerName("Infosys BPM Services Ltd");
        w2.setEstablishmentCode("KA-BLR-0081273-000");
        w2.setMonthlyWage(new BigDecimal("24000.00"));
        w2.setAddress("Apt 12B, Green Glen Layout, Bellandur");
        w2.setState("Karnataka");
        w2.setDistrict("Bengaluru Urban");
        w2.setPincode("560103");
        w2.setBankName("HDFC Bank");
        w2.setBankAccountNo("50100293847561");
        w2.setBankIfsc("HDFC0000287");
        w2.setBranchName("Bellandur Hub");

        Worker w3 = new Worker();
        w3.setUser(workerUser3);
        w3.setEsicIpNumber("1109988776");
        w3.setAadhaarNumber("9901-4455-6677");
        w3.setDateOfBirth(LocalDate.of(1986, 4, 2));
        w3.setGender("Male");
        w3.setEmployerName("Gujarat Ambuja Exports Ltd");
        w3.setEstablishmentCode("GJ-AHM-0099881-000");
        w3.setMonthlyWage(new BigDecimal("19800.00"));
        w3.setAddress("Plot 88, GIDC Industrial Estate, Vatva");
        w3.setState("Gujarat");
        w3.setDistrict("Ahmedabad");
        w3.setPincode("382445");
        w3.setBankName("Bank of Baroda");
        w3.setBankAccountNo("19280100023456");
        w3.setBankIfsc("BARB0VADODR");
        w3.setBranchName("Vatva Industrial Area");

        Worker w4 = new Worker();
        w4.setUser(workerUser4);
        w4.setEsicIpNumber("1105544332");
        w4.setAadhaarNumber("2365-7788-9900");
        w4.setDateOfBirth(LocalDate.of(1995, 8, 14));
        w4.setGender("Female");
        w4.setEmployerName("Delhi Metro Rail Contractors Ltd");
        w4.setEstablishmentCode("DL-DEL-0055441-000");
        w4.setMonthlyWage(new BigDecimal("18200.00"));
        w4.setAddress("H.No 45, Gali No 2, Rohini Sector 16");
        w4.setState("Delhi");
        w4.setDistrict("North West Delhi");
        w4.setPincode("110089");
        w4.setBankName("Punjab National Bank");
        w4.setBankAccountNo("0459000100987654");
        w4.setBankIfsc("PUNB0045900");
        w4.setBranchName("Rohini Branch");

        workerRepository.saveAll(List.of(w1, w2, w3, w4));

        // 3. Create Insurance Policies
        InsurancePolicy p1 = new InsurancePolicy();
        p1.setPolicyCode("ESIC-MED-01");
        p1.setTitle("Medical Benefit Scheme");
        p1.setCategory("Medical");
        p1.setDescription("Provides comprehensive medical care from basic dispensary consultation to super-specialty tertiary hospital treatment for insured workers and their dependent family members without upper ceiling.");
        p1.setMaxCoverageAmount(new BigDecimal("500000.00"));
        p1.setWagePercentage(new BigDecimal("100.00"));
        p1.setMinContributionMonths(3);
        p1.setEligibilityCriteria("Insured person entering insurable employment with active ESIC e-Pehchan card from day one.");
        p1.setRequiredDocuments("Doctor Prescription, Hospital Admission Slip, Diagnostic Investigation Reports, ESIC Pehchan Card");
        p1.setIcon("Stethoscope");
        p1.setActive(true);

        InsurancePolicy p2 = new InsurancePolicy();
        p2.setPolicyCode("ESIC-SICK-02");
        p2.setTitle("Standard Sickness Benefit");
        p2.setCategory("Sickness");
        p2.setDescription("Cash compensation paid to an insured worker during temporary certified illness up to 91 days in any 2 consecutive benefit periods, payable at 70% of average daily wage.");
        p2.setMaxCoverageAmount(new BigDecimal("35000.00"));
        p2.setWagePercentage(new BigDecimal("70.00"));
        p2.setMinContributionMonths(9);
        p2.setEligibilityCriteria("Worker must have contributed for not less than 78 days in the corresponding contribution period.");
        p2.setRequiredDocuments("Form-8 Certificate of Sickness, Medical Certificate signed by IMO, Official Attendance / Leave record");
        p2.setIcon("Activity");
        p2.setActive(true);

        InsurancePolicy p3 = new InsurancePolicy();
        p3.setPolicyCode("ESIC-MAT-03");
        p3.setTitle("Maternity Benefit Scheme");
        p3.setCategory("Maternity");
        p3.setDescription("Full cash payment for confinement, miscarriage, or sickness arising out of pregnancy up to 26 weeks (extendable by 1 month on medical advice) at 100% of average daily wage.");
        p3.setMaxCoverageAmount(new BigDecimal("85000.00"));
        p3.setWagePercentage(new BigDecimal("100.00"));
        p3.setMinContributionMonths(9);
        p3.setEligibilityCriteria("Insured woman worker having contributed for at least 70 days in two preceding contribution periods.");
        p3.setRequiredDocuments("Form-19 Notice of Pregnancy, Obstetrician Ultrasound Report, Expected Confinement Certificate, Bank Proof");
        p3.setIcon("HeartPulse");
        p3.setActive(true);

        InsurancePolicy p4 = new InsurancePolicy();
        p4.setPolicyCode("ESIC-DIS-04");
        p4.setTitle("Temporary / Permanent Disablement Benefit");
        p4.setCategory("Disablement");
        p4.setDescription("Cash benefit paid in case of temporary or permanent disability arising from employment accident or occupational hazard. Temporary benefit paid at 90% wage until recovery; permanent benefit provided as lifelong pension.");
        p4.setMaxCoverageAmount(new BigDecimal("150000.00"));
        p4.setWagePercentage(new BigDecimal("90.00"));
        p4.setMinContributionMonths(1);
        p4.setEligibilityCriteria("Employment injury or occupational hazard sustained during and in the course of insurable employment.");
        p4.setRequiredDocuments("Form-16 Accident Report from Employer, Hospital Discharge Summary, Medical Board Disability Assessment");
        p4.setIcon("Accessibility");
        p4.setActive(true);

        InsurancePolicy p5 = new InsurancePolicy();
        p5.setPolicyCode("ESIC-DEP-05");
        p5.setTitle("Dependants' Benefit Scheme");
        p5.setCategory("Dependants");
        p5.setDescription("Monthly pension paid to dependants of an insured worker who dies as a result of employment injury. Payable at 90% of daily wage distributed among widow and children.");
        p5.setMaxCoverageAmount(new BigDecimal("300000.00"));
        p5.setWagePercentage(new BigDecimal("90.00"));
        p5.setMinContributionMonths(1);
        p5.setEligibilityCriteria("Death of insured worker due to occupational accident or employment disease with verified dependency.");
        p5.setRequiredDocuments("Death Certificate, Form-18 Dependant Claim, Post-Mortem Report, Legal Heir / Family Certificate");
        p5.setIcon("Users");
        p5.setActive(true);

        InsurancePolicy p6 = new InsurancePolicy();
        p6.setPolicyCode("ESIC-UNEMP-06");
        p6.setTitle("Atal Beemit Vyakti Kalyan Yojana");
        p6.setCategory("Unemployment");
        p6.setDescription("Cash relief directly deposited in bank account during involuntary unemployment or retrenchment. Benefit payable for up to 90 days at 50% average daily wage.");
        p6.setMaxCoverageAmount(new BigDecimal("50000.00"));
        p6.setWagePercentage(new BigDecimal("50.00"));
        p6.setMinContributionMonths(24);
        p6.setEligibilityCriteria("Minimum 2 years of insurable employment with at least 78 days contribution in preceding 4 periods.");
        p6.setRequiredDocuments("Retrenchment / Relieving Letter from Employer, Aadhaar Card, Bank Account Details, Non-employment affidavit");
        p6.setIcon("Briefcase");
        p6.setActive(true);

        InsurancePolicy p7 = new InsurancePolicy();
        p7.setPolicyCode("ESIC-FUN-07");
        p7.setTitle("Funeral Expenses Benefit");
        p7.setCategory("Funeral");
        p7.setDescription("Lump sum cash grant of ₹15,000 paid to the eldest surviving member of the family or person incurring funeral expenditure upon the demise of an insured worker.");
        p7.setMaxCoverageAmount(new BigDecimal("15000.00"));
        p7.setWagePercentage(new BigDecimal("100.00"));
        p7.setMinContributionMonths(1);
        p7.setEligibilityCriteria("Insured worker registered in ESIC database at time of death.");
        p7.setRequiredDocuments("Death Certificate, Funeral Expense Declaration, Receipt of Cremation / Burial, Claimant Identity Proof");
        p7.setIcon("FileText");
        p7.setActive(true);

        policyRepository.saveAll(List.of(p1, p2, p3, p4, p5, p6, p7));

        // 4. Enroll Workers in Policies
        workerPolicyRepository.saveAll(List.of(
                new WorkerPolicy(w1, p1, LocalDate.of(2024, 3, 1)),
                new WorkerPolicy(w1, p2, LocalDate.of(2024, 3, 1)),
                new WorkerPolicy(w1, p4, LocalDate.of(2024, 3, 1)),
                new WorkerPolicy(w2, p1, LocalDate.of(2023, 8, 15)),
                new WorkerPolicy(w2, p3, LocalDate.of(2023, 8, 15)),
                new WorkerPolicy(w3, p1, LocalDate.of(2022, 1, 10)),
                new WorkerPolicy(w3, p4, LocalDate.of(2022, 1, 10)),
                new WorkerPolicy(w3, p6, LocalDate.of(2022, 1, 10)),
                new WorkerPolicy(w4, p1, LocalDate.of(2024, 5, 1)),
                new WorkerPolicy(w4, p2, LocalDate.of(2024, 5, 1))
        ));

        // 5. Create Claims
        // Claim 1: Approved Sickness
        InsuranceClaim c1 = new InsuranceClaim();
        c1.setClaimNumber("CLM-2026-00101");
        c1.setWorker(w1);
        c1.setPolicy(p2);
        c1.setClaimAmount(new BigDecimal("14500.00"));
        c1.setApprovedAmount(new BigDecimal("14500.00"));
        c1.setIncidentDate(LocalDate.of(2026, 1, 18));
        c1.setHospitalOrEmployerName("ESIC Model Hospital, Chinchwad");
        c1.setDiagnosisOrReason("Acute viral fever and respiratory distress requiring 14 days medically certified rest");
        c1.setStatus(ClaimStatus.APPROVED);
        c1.setAssignedOfficer(officerVerma);
        c1.setOfficerRemarks("All Form-8 sickness certificates and IMO signatures verified. Payout sanctioned for 14 days at 70% daily wage rate.");
        c1.setCreatedAt(LocalDateTime.now().minusDays(18));
        c1.setUpdatedAt(LocalDateTime.now().minusDays(12));
        claimRepository.save(c1);

        // Claim 2: Under Review Maternity
        InsuranceClaim c2 = new InsuranceClaim();
        c2.setClaimNumber("CLM-2026-00102");
        c2.setWorker(w2);
        c2.setPolicy(p3);
        c2.setClaimAmount(new BigDecimal("65000.00"));
        c2.setIncidentDate(LocalDate.of(2026, 2, 1));
        c2.setHospitalOrEmployerName("Cloudnine Hospital, Bellandur");
        c2.setDiagnosisOrReason("Maternity leave claim for 26 weeks confinement and delivery of healthy child");
        c2.setStatus(ClaimStatus.UNDER_REVIEW);
        c2.setAssignedOfficer(officerVerma);
        c2.setOfficerRemarks("Initial review in progress. Verifying Form-19 and contribution days in previous 2 quarters.");
        c2.setCreatedAt(LocalDateTime.now().minusDays(10));
        c2.setUpdatedAt(LocalDateTime.now().minusDays(7));
        claimRepository.save(c2);

        // Claim 3: Docs Required Disablement
        InsuranceClaim c3 = new InsuranceClaim();
        c3.setClaimNumber("CLM-2026-00103");
        c3.setWorker(w3);
        c3.setPolicy(p4);
        c3.setClaimAmount(new BigDecimal("38000.00"));
        c3.setIncidentDate(LocalDate.of(2026, 2, 12));
        c3.setHospitalOrEmployerName("Shalby Multi-Specialty Hospital, Naroda");
        c3.setDiagnosisOrReason("Right wrist fracture and ligament strain while operating packing machinery at plant");
        c3.setStatus(ClaimStatus.DOCS_REQUIRED);
        c3.setAssignedOfficer(officerSharma);
        c3.setOfficerRemarks("Employer Form-16 accident report submitted has incomplete supervisor signature. Please upload attested plant accident report.");
        c3.setAdditionalDocRequested("Attested Form-16 Plant Accident Report with Factory Inspector Stamp");
        c3.setCreatedAt(LocalDateTime.now().minusDays(6));
        c3.setUpdatedAt(LocalDateTime.now().minusDays(4));
        claimRepository.save(c3);

        // Claim 4: Pending Medical
        InsuranceClaim c4 = new InsuranceClaim();
        c4.setClaimNumber("CLM-2026-00104");
        c4.setWorker(w4);
        c4.setPolicy(p1);
        c4.setClaimAmount(new BigDecimal("18200.00"));
        c4.setIncidentDate(LocalDate.of(2026, 2, 25));
        c4.setHospitalOrEmployerName("Max Super Speciality Hospital, Shalimar Bagh");
        c4.setDiagnosisOrReason("Emergency laparoscopic appendectomy during severe abdominal colic");
        c4.setStatus(ClaimStatus.PENDING);
        c4.setCreatedAt(LocalDateTime.now().minusDays(2));
        c4.setUpdatedAt(LocalDateTime.now().minusDays(2));
        claimRepository.save(c4);

        // Claim 5: Disbursed Disablement
        InsuranceClaim c5 = new InsuranceClaim();
        c5.setClaimNumber("CLM-2026-00105");
        c5.setWorker(w1);
        c5.setPolicy(p4);
        c5.setClaimAmount(new BigDecimal("28000.00"));
        c5.setApprovedAmount(new BigDecimal("28000.00"));
        c5.setIncidentDate(LocalDate.of(2025, 11, 5));
        c5.setHospitalOrEmployerName("Ruby Hall Clinic, Pune");
        c5.setDiagnosisOrReason("Temporary disablement due to machinery burn on left forearm while on duty");
        c5.setStatus(ClaimStatus.DISBURSED);
        c5.setAssignedOfficer(officerSharma);
        c5.setOfficerRemarks("Claim approved by Medical Board and disbursed directly via PFMS to State Bank of India account.");
        c5.setCreatedAt(LocalDateTime.now().minusDays(45));
        c5.setUpdatedAt(LocalDateTime.now().minusDays(30));
        claimRepository.save(c5);

        // 6. Claim Documents
        documentRepository.saveAll(List.of(
                new ClaimDocument(c1, "Medical Certificate", "Medical_Fitness_Cert_Form8.pdf", "doc_1_med_cert.pdf", "application/pdf", 245760L),
                new ClaimDocument(c1, "Prescription Slip", "ESIC_Pharmacy_Rx_0122.pdf", "doc_2_prescription.pdf", "application/pdf", 184320L),
                new ClaimDocument(c2, "Notice of Pregnancy (Form-19)", "Form19_Maternity_Notice.pdf", "doc_3_form19.pdf", "application/pdf", 312450L),
                new ClaimDocument(c2, "Doctor Confinement Certificate", "Obstetrics_Confinement_Cert.pdf", "doc_4_confinement.pdf", "application/pdf", 421000L),
                new ClaimDocument(c3, "Hospital Discharge Summary", "Shalby_Orthopedic_Discharge.pdf", "doc_5_discharge.pdf", "application/pdf", 548900L),
                new ClaimDocument(c3, "Employer Accident Report (Form-16)", "Form16_Employer_Incident.pdf", "doc_6_form16.pdf", "application/pdf", 198200L),
                new ClaimDocument(c4, "Emergency Admission Report", "Emergency_Max_Admission.pdf", "doc_7_admission.pdf", "application/pdf", 389200L),
                new ClaimDocument(c5, "Medical Board Disability Certificate", "Medical_Board_Evaluation_Cert.pdf", "doc_8_board_cert.pdf", "application/pdf", 612000L)
        ));

        // 7. Status History
        statusHistoryRepository.saveAll(List.of(
                new ClaimStatusHistory(c1, "NEW", "PENDING", "Claim registered successfully by worker Ramesh Kumar", workerUser1, workerUser1.getFullName()),
                new ClaimStatusHistory(c1, "PENDING", "UNDER_REVIEW", "Assigned to Claims Officer Kavita Verma for document inspection", officerVerma, officerVerma.getFullName()),
                new ClaimStatusHistory(c1, "UNDER_REVIEW", "DOCS_VERIFIED", "Medical certificate and prescription slips found valid and genuine", officerVerma, officerVerma.getFullName()),
                new ClaimStatusHistory(c1, "DOCS_VERIFIED", "APPROVED", "Claim sanctioned for ₹14,500. Payout schedule queued for release", officerVerma, officerVerma.getFullName()),

                new ClaimStatusHistory(c2, "NEW", "PENDING", "Maternity benefit claim submitted online with 2 attachments", workerUser2, workerUser2.getFullName()),
                new ClaimStatusHistory(c2, "PENDING", "UNDER_REVIEW", "Officer Verma assigned. Verification of contribution window underway", officerVerma, officerVerma.getFullName()),

                new ClaimStatusHistory(c3, "NEW", "PENDING", "Industrial injury disablement claim submitted by Suresh Patel", workerUser3, workerUser3.getFullName()),
                new ClaimStatusHistory(c3, "PENDING", "UNDER_REVIEW", "Review started by Branch Officer Sunil Sharma", officerSharma, officerSharma.getFullName()),
                new ClaimStatusHistory(c3, "UNDER_REVIEW", "DOCS_REQUIRED", "Employer signature missing on Form-16. Additional attested document requested", officerSharma, officerSharma.getFullName()),

                new ClaimStatusHistory(c4, "NEW", "PENDING", "Emergency hospitalization reimbursement claim filed by Anita Devi", workerUser4, workerUser4.getFullName()),

                new ClaimStatusHistory(c5, "NEW", "PENDING", "Accident compensation claim registered", workerUser1, workerUser1.getFullName()),
                new ClaimStatusHistory(c5, "PENDING", "APPROVED", "Disability assessed and approved by regional medical committee", officerSharma, officerSharma.getFullName()),
                new ClaimStatusHistory(c5, "APPROVED", "DISBURSED", "Amount ₹28,000 credited to worker SBI account via PFMS direct transfer", admin, admin.getFullName())
        ));

        // 8. Notifications
        notificationRepository.saveAll(List.of(
                new Notification(workerUser1, "Claim CLM-2026-00101 Approved", "Your Sickness Benefit claim of ₹14,500 has been verified and sanctioned.", "CLAIM_UPDATE", "/worker/claims/" + c1.getId()),
                new Notification(workerUser2, "Claim CLM-2026-00102 Under Review", "Your Maternity Benefit claim is currently being inspected by Officer Kavita Verma.", "CLAIM_UPDATE", "/worker/claims/" + c2.getId()),
                new Notification(workerUser3, "Action Required: Additional Document Needed", "Officer Sunil Sharma requested an attested Form-16 Plant Accident report for claim CLM-2026-00103.", "CLAIM_UPDATE", "/worker/claims/" + c3.getId()),
                new Notification(workerUser1, "Disbursement Successful: CLM-2026-00105", "Compensation of ₹28,000 has been credited to your SBI account ending in 7263.", "CLAIM_UPDATE", "/worker/claims/" + c5.getId()),
                new Notification(officerVerma, "New Claim Assigned: CLM-2026-00102", "Maternity benefit claim from Priya Sharma has been allocated to your review queue.", "SYSTEM_INFO", "/officer/claims/" + c2.getId()),
                new Notification(officerSharma, "New Claim Assigned: CLM-2026-00103", "Disablement claim from Suresh Patel requires employer injury verification.", "SYSTEM_INFO", "/officer/claims/" + c3.getId())
        ));

        log.info("ESIC Insurance data seeding completed successfully! Ready for demonstration.");
    }
}
