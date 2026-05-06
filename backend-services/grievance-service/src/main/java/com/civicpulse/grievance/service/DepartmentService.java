package com.civicpulse.grievance.service;

import com.civicpulse.grievance.dto.CreateDepartmentRequest;
import com.civicpulse.grievance.dto.DepartmentResponse;
import com.civicpulse.grievance.entity.Department;
import com.civicpulse.grievance.exception.DuplicateResourceException;
import com.civicpulse.grievance.exception.ResourceNotFoundException;
import com.civicpulse.grievance.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    @Transactional
    public DepartmentResponse createDepartment(CreateDepartmentRequest request) {
        if (departmentRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Department already exists: " + request.getName());
        }

        Department department = Department.builder()
                .name(request.getName())
                .description(request.getDescription())
                .slaHours(request.getSlaHours() != null ? request.getSlaHours() : 72)
                .isActive(true)
                .build();

        department = departmentRepository.save(department);
        log.info("Department created: {}", department.getName());
        return mapToResponse(department);
    }

    public List<DepartmentResponse> getAllDepartments() {
        return departmentRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public DepartmentResponse updateSla(UUID departmentId, Integer slaHours) {
        Department dept = departmentRepository.findById(departmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found: " + departmentId));

        dept.setSlaHours(slaHours);
        dept = departmentRepository.save(dept);
        log.info("SLA updated for department {}: {} hours", dept.getName(), slaHours);
        return mapToResponse(dept);
    }

    private DepartmentResponse mapToResponse(Department dept) {
        return DepartmentResponse.builder()
                .id(dept.getId())
                .name(dept.getName())
                .description(dept.getDescription())
                .slaHours(dept.getSlaHours())
                .isActive(dept.getIsActive())
                .build();
    }
}
