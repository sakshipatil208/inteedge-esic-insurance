package com.inteedge.insurance.controller;

import com.inteedge.insurance.dto.AuthDto;
import com.inteedge.insurance.dto.WorkerDto;
import com.inteedge.insurance.entity.Role;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.exception.BadRequestException;
import com.inteedge.insurance.repository.UserRepository;
import com.inteedge.insurance.service.AuthService;
import com.inteedge.insurance.service.WorkerService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/workers")
public class WorkerController {

    @Autowired
    private WorkerService workerService;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'OFFICER')")
    public ResponseEntity<Page<WorkerDto.WorkerSummaryDto>> getAllWorkers(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<WorkerDto.WorkerSummaryDto> workers = workerService.getAllWorkers(keyword, page, size);
        return ResponseEntity.ok(workers);
    }

    @GetMapping("/officers")
    @PreAuthorize("hasAnyRole('ADMIN', 'OFFICER')")
    public ResponseEntity<List<Map<String, Object>>> getAllOfficers() {
        List<Map<String, Object>> officers = userRepository.findByRole(Role.ROLE_OFFICER).stream()
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("fullName", u.getFullName());
                    m.put("email", u.getEmail());
                    m.put("phone", u.getPhone());
                    m.put("active", u.isActive());
                    return m;
                }).collect(Collectors.toList());
        return ResponseEntity.ok(officers);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AuthDto.UserProfileDto> registerWorkerByAdmin(@Valid @RequestBody AuthDto.RegisterRequest request) {
        AuthDto.AuthResponse created = authService.registerWorker(request);
        AuthDto.UserProfileDto profile = authService.getUserProfile(created.getUserId());
        return ResponseEntity.ok(profile);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'OFFICER')")
    public ResponseEntity<AuthDto.UserProfileDto> getWorkerById(@PathVariable Long id) {
        Worker worker = workerService.getWorkerById(id);
        AuthDto.UserProfileDto dto = authService.getUserProfile(worker.getUser().getId());
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/profile/me")
    @PreAuthorize("hasRole('WORKER')")
    public ResponseEntity<AuthDto.UserProfileDto> getMyWorkerProfile(@AuthenticationPrincipal User user) {
        AuthDto.UserProfileDto dto = authService.getUserProfile(user.getId());
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'WORKER')")
    public ResponseEntity<WorkerDto.WorkerSummaryDto> updateWorker(
            @PathVariable Long id,
            @Valid @RequestBody WorkerDto.WorkerUpdateRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        Worker worker = workerService.getWorkerById(id);
        if (currentUser.getRole() == Role.ROLE_WORKER && !worker.getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only update your own worker profile.");
        }
        WorkerDto.WorkerSummaryDto updated = workerService.updateWorkerProfile(id, request);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Boolean> toggleWorkerStatus(@PathVariable Long id) {
        boolean newStatus = workerService.toggleWorkerStatus(id);
        return ResponseEntity.ok(newStatus);
    }
}
