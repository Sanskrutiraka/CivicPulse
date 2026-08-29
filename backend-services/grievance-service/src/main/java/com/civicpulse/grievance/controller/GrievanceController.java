package com.civicpulse.grievance.controller;

import com.civicpulse.grievance.dto.*;
import com.civicpulse.grievance.service.GrievanceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/grievances")
@RequiredArgsConstructor
public class GrievanceController {

    private final GrievanceService grievanceService;

    // ===== CITIZEN ENDPOINTS =====

    @PostMapping
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<GrievanceResponse> submitGrievance(
            Authentication auth,
            @Valid @RequestBody CreateGrievanceRequest request) {
        GrievanceResponse response = grievanceService.submitGrievance(auth.getName(), request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<Page<GrievanceResponse>> getGrievances(
            Authentication auth,
            @PageableDefault(size = 20) Pageable pageable) {
        String role = auth.getAuthorities().iterator().next().getAuthority();

        if (role.equals("ROLE_CITIZEN")) {
            return ResponseEntity.ok(grievanceService.getCitizenGrievances(auth.getName(), pageable));
        } else if (role.equals("ROLE_OFFICER")) {
            return ResponseEntity.ok(grievanceService.getOfficerGrievances(auth.getName(), pageable));
        } else {
            // ADMIN sees all — corrected to call getAllGrievances
            return ResponseEntity.ok(grievanceService.getAllGrievances(pageable));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<GrievanceResponse> getGrievanceById(
            @PathVariable UUID id,
            Authentication auth) {
        String userRole = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(grievanceService.getGrievanceById(id, auth.getName(), userRole));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<java.util.List<com.civicpulse.grievance.entity.GrievanceStatusHistory>> getGrievanceHistory(
            @PathVariable UUID id) {
        return ResponseEntity.ok(grievanceService.getGrievanceHistory(id));
    }

    @PostMapping("/{id}/feedback")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<GrievanceResponse> submitFeedback(
            @PathVariable UUID id,
            Authentication auth,
            @Valid @RequestBody FeedbackRequest request) {
        return ResponseEntity.ok(grievanceService.submitFeedback(id, auth.getName(), request));
    }

    @GetMapping("/{id}/feedback")
    @PreAuthorize("hasAnyRole('CITIZEN', 'OFFICER', 'ADMIN')")
    public ResponseEntity<java.util.List<FeedbackResponse>> getFeedbackByGrievance(
            @PathVariable UUID id,
            Authentication auth) {
        String userRole = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(grievanceService.getFeedbackByGrievance(id, auth.getName(), userRole));
    }

    @GetMapping("/feedback/all")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<Page<FeedbackResponse>> getAllFeedback(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(grievanceService.getAllFeedback(pageable));
    }

    @GetMapping("/stats")
    public ResponseEntity<GrievanceStatsResponse> getStats() {
        return ResponseEntity.ok(grievanceService.getGrievanceStats());
    }

    // ===== OFFICER ENDPOINTS =====

    @GetMapping("/review-queue")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<Page<GrievanceResponse>> getReviewQueue(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(grievanceService.getReviewQueue(pageable));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('CITIZEN', 'OFFICER', 'ADMIN')")
    public ResponseEntity<GrievanceResponse> updateStatus(
            @PathVariable UUID id,
            Authentication auth,
            @Valid @RequestBody UpdateStatusRequest request) {
        String userRole = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(grievanceService.updateStatus(id, auth.getName(), userRole, request));
    }

    @PutMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<GrievanceResponse> assignGrievance(
            @PathVariable UUID id,
            Authentication auth,
            @Valid @RequestBody AssignRequest request) {
        String userRole = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(grievanceService.assignGrievance(id, auth.getName(), userRole, request));
    }

    @PutMapping("/{id}/escalate")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<GrievanceResponse> escalateGrievance(
            @PathVariable UUID id,
            Authentication auth) {
        String userRole = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(grievanceService.escalateGrievance(id, auth.getName(), userRole));
    }

    @PutMapping("/{id}/ai-override")
    @PreAuthorize("hasAnyRole('OFFICER', 'ADMIN')")
    public ResponseEntity<GrievanceResponse> overrideAiDecision(
            @PathVariable UUID id,
            Authentication auth,
            @Valid @RequestBody AiOverrideRequest request) {
        String userRole = auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
        return ResponseEntity.ok(grievanceService.overrideAiDecision(id, auth.getName(), userRole, request));
    }
}
