package com.inteedge.insurance.service;

import com.inteedge.insurance.dto.WorkerDto;
import com.inteedge.insurance.entity.User;
import com.inteedge.insurance.entity.Worker;
import com.inteedge.insurance.exception.ResourceNotFoundException;
import com.inteedge.insurance.repository.UserRepository;
import com.inteedge.insurance.repository.WorkerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkerService {

    @Autowired
    private WorkerRepository workerRepository;

    @Autowired
    private UserRepository userRepository;

    public Worker getWorkerById(Long id) {
        return workerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Worker not found with ID: " + id));
    }

    public Worker getWorkerByUserId(Long userId) {
        return workerRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Worker record not linked to user ID: " + userId));
    }

    public Page<WorkerDto.WorkerSummaryDto> getAllWorkers(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Worker> workerPage;

        if (keyword != null && !keyword.trim().isEmpty()) {
            workerPage = workerRepository.searchWorkers(keyword.trim(), pageable);
        } else {
            workerPage = workerRepository.findAll(pageable);
        }

        return workerPage.map(this::mapToSummaryDto);
    }

    @Transactional
    public WorkerDto.WorkerSummaryDto updateWorkerProfile(Long workerId, WorkerDto.WorkerUpdateRequest req) {
        Worker worker = getWorkerById(workerId);
        User user = worker.getUser();

        if (req.getFullName() != null && !req.getFullName().trim().isEmpty()) {
            user.setFullName(req.getFullName().trim());
        }
        if (req.getPhone() != null) {
            user.setPhone(req.getPhone().trim());
        }
        userRepository.save(user);

        if (req.getEmployerName() != null) worker.setEmployerName(req.getEmployerName().trim());
        if (req.getMonthlyWage() != null) worker.setMonthlyWage(req.getMonthlyWage());
        if (req.getAddress() != null) worker.setAddress(req.getAddress().trim());
        if (req.getState() != null) worker.setState(req.getState().trim());
        if (req.getDistrict() != null) worker.setDistrict(req.getDistrict().trim());
        if (req.getPincode() != null) worker.setPincode(req.getPincode().trim());
        if (req.getBankName() != null) worker.setBankName(req.getBankName().trim());
        if (req.getBankAccountNo() != null) worker.setBankAccountNo(req.getBankAccountNo().trim());
        if (req.getBankIfsc() != null) worker.setBankIfsc(req.getBankIfsc().trim());
        if (req.getBranchName() != null) worker.setBranchName(req.getBranchName().trim());

        Worker saved = workerRepository.save(worker);
        return mapToSummaryDto(saved);
    }

    @Transactional
    public boolean toggleWorkerStatus(Long workerId) {
        Worker worker = getWorkerById(workerId);
        User user = worker.getUser();
        boolean newStatus = !user.isActive();
        user.setActive(newStatus);
        userRepository.save(user);
        return newStatus;
    }

    private WorkerDto.WorkerSummaryDto mapToSummaryDto(Worker worker) {
        WorkerDto.WorkerSummaryDto dto = new WorkerDto.WorkerSummaryDto();
        dto.setId(worker.getId());
        dto.setUserId(worker.getUser().getId());
        dto.setFullName(worker.getUser().getFullName());
        dto.setEmail(worker.getUser().getEmail());
        dto.setPhone(worker.getUser().getPhone());
        dto.setEsicIpNumber(worker.getEsicIpNumber());
        dto.setAadhaarNumber(worker.getAadhaarNumber());
        dto.setEmployerName(worker.getEmployerName());
        dto.setMonthlyWage(worker.getMonthlyWage());
        dto.setState(worker.getState());
        dto.setDistrict(worker.getDistrict());
        dto.setActive(worker.getUser().isActive());
        dto.setCreatedAt(worker.getCreatedAt());
        return dto;
    }
}
