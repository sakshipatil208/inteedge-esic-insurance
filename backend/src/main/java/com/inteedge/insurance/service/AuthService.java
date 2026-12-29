package com.inteedge.insurance.service;

import com.inteedge.insurance.config.JwtService;
import com.inteedge.insurance.dto.AuthDto;
import com.inteedge.insurance.entity.InsurancePolicy;
import com.inteedge.insurance.entity.Role;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.entity.WorkerPolicy;
import com.inteedge.insurance.exception.BadRequestException;
import com.inteedge.insurance.exception.ResourceNotFoundException;
import com.inteedge.insurance.repository.InsurancePolicyRepository;
import com.inteedge.insurance.repository.UserRepository;
import com.inteedge.insurance.repository.WorkerPolicyRepository;
import com.inteedge.insurance.repository.WorkerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private WorkerRepository workerRepository;

    @Autowired
    private InsurancePolicyRepository policyRepository;

    @Autowired
    private WorkerPolicyRepository workerPolicyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private NotificationService notificationService;

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!user.isActive()) {
            throw new BadRequestException("This account is currently disabled. Please contact the administrator.");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", user.getRole().name());
        extraClaims.put("fullName", user.getFullName());
        extraClaims.put("userId", user.getId());

        Long workerId = null;
        String esicIpNumber = null;
        if (user.getRole() == Role.ROLE_WORKER) {
            Optional<Worker> workerOpt = workerRepository.findByUserId(user.getId());
            if (workerOpt.isPresent()) {
                workerId = workerOpt.get().getId();
                esicIpNumber = workerOpt.get().getEsicIpNumber();
                extraClaims.put("workerId", workerId);
                extraClaims.put("esicIpNumber", esicIpNumber);
            }
        }

        String token = jwtService.generateToken(user.getEmail(), extraClaims);
        return new AuthDto.AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getRole(), workerId, esicIpNumber);
    }

    @Transactional
    public AuthDto.AuthResponse registerWorker(AuthDto.RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("An account with this email address already exists.");
        }

        if (workerRepository.existsByEsicIpNumber(request.getEsicIpNumber().trim())) {
            throw new BadRequestException("An ESIC Insured Person record already exists with IP number: " + request.getEsicIpNumber());
        }

        if (workerRepository.existsByAadhaarNumber(request.getAadhaarNumber().trim())) {
            throw new BadRequestException("An account with this Aadhaar number already exists.");
        }

        // 1. Create User
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone());
        user.setRole(Role.ROLE_WORKER);
        user.setActive(true);
        User savedUser = userRepository.save(user);

        // 2. Create Worker
        Worker worker = new Worker();
        worker.setUser(savedUser);
        worker.setEsicIpNumber(request.getEsicIpNumber().trim());
        worker.setAadhaarNumber(request.getAadhaarNumber().trim());
        worker.setDateOfBirth(request.getDateOfBirth());
        worker.setGender(request.getGender() != null ? request.getGender() : "Male");
        worker.setEmployerName(request.getEmployerName().trim());
        worker.setEstablishmentCode(request.getEstablishmentCode().trim());
        worker.setMonthlyWage(request.getMonthlyWage() != null ? request.getMonthlyWage() : new java.math.BigDecimal("18500.00"));
        worker.setAddress(request.getAddress().trim());
        worker.setState(request.getState().trim());
        worker.setDistrict(request.getDistrict().trim());
        worker.setPincode(request.getPincode().trim());
        worker.setBankName(request.getBankName().trim());
        worker.setBankAccountNo(request.getBankAccountNo().trim());
        worker.setBankIfsc(request.getBankIfsc().trim());
        worker.setBranchName(request.getBranchName() != null ? request.getBranchName().trim() : "");
        Worker savedWorker = workerRepository.save(worker);

        // 3. Automatically enroll worker in default standard policies (Medical Benefit & Sickness Benefit)
        List<InsurancePolicy> defaultPolicies = policyRepository.findByActiveTrue();
        for (InsurancePolicy p : defaultPolicies) {
            if ("ESIC-MED-01".equals(p.getPolicyCode()) || "ESIC-SICK-02".equals(p.getPolicyCode())) {
                WorkerPolicy wp = new WorkerPolicy(savedWorker, p, LocalDate.now());
                workerPolicyRepository.save(wp);
            }
        }

        // 4. Welcome notification
        notificationService.createNotification(
                savedUser,
                "Welcome to InteEdge ESIC Portal",
                "Your ESIC Insured Person registration (IP: " + savedWorker.getEsicIpNumber() + ") is successful. You have been enrolled in statutory ESIC benefits.",
                "SYSTEM_INFO",
                "/worker/profile"
        );

        // 5. Generate Token
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", savedUser.getRole().name());
        extraClaims.put("fullName", savedUser.getFullName());
        extraClaims.put("userId", savedUser.getId());
        extraClaims.put("workerId", savedWorker.getId());
        extraClaims.put("esicIpNumber", savedWorker.getEsicIpNumber());

        String token = jwtService.generateToken(savedUser.getEmail(), extraClaims);
        return new AuthDto.AuthResponse(token, savedUser.getId(), savedUser.getEmail(), savedUser.getFullName(), savedUser.getRole(), savedWorker.getId(), savedWorker.getEsicIpNumber());
    }

    public AuthDto.UserProfileDto getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        AuthDto.UserProfileDto dto = new AuthDto.UserProfileDto();
        dto.setUserId(user.getId());
        dto.setEmail(user.getEmail());
        dto.setFullName(user.getFullName());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());

        if (user.getRole() == Role.ROLE_WORKER) {
            workerRepository.findByUserId(user.getId()).ifPresent(w -> {
                dto.setWorkerId(w.getId());
                dto.setEsicIpNumber(w.getEsicIpNumber());
                dto.setAadhaarNumber(w.getAadhaarNumber());
                dto.setDateOfBirth(w.getDateOfBirth());
                dto.setGender(w.getGender());
                dto.setEmployerName(w.getEmployerName());
                dto.setEstablishmentCode(w.getEstablishmentCode());
                dto.setMonthlyWage(w.getMonthlyWage());
                dto.setAddress(w.getAddress());
                dto.setState(w.getState());
                dto.setDistrict(w.getDistrict());
                dto.setPincode(w.getPincode());
                dto.setBankName(w.getBankName());
                dto.setBankAccountNo(w.getBankAccountNo());
                dto.setBankIfsc(w.getBankIfsc());
                dto.setBranchName(w.getBranchName());
            });
        }

        return dto;
    }
}
