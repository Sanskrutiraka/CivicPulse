package com.civicpulse.grievance.service;

import com.civicpulse.grievance.client.AiServiceClient;
import com.civicpulse.grievance.client.AiServiceDto;
import com.civicpulse.grievance.dto.*;
import com.civicpulse.grievance.entity.*;
import com.civicpulse.grievance.exception.ResourceNotFoundException;
import com.civicpulse.grievance.exception.InvalidOperationException;
import com.civicpulse.grievance.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class GrievanceService {

    private final GrievanceRepository grievanceRepository;
    private final DepartmentRepository departmentRepository;
    private final StatusHistoryRepository statusHistoryRepository;
    private final FeedbackRepository feedbackRepository;
    private final AiServiceClient aiServiceClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    private static final double CONFIDENCE_THRESHOLD = 0.7;

    // ==================== CITIZEN OPERATIONS ====================

    @Transactional
    public GrievanceResponse submitGrievance(String citizenId, CreateGrievanceRequest request) {
        log.info("New grievance submitted by citizen: {}", citizenId);

        Grievance grievance = Grievance.builder()
                .citizenId(UUID.fromString(citizenId))
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .status(GrievanceStatus.SUBMITTED)
                .priority(Priority.MEDIUM)
                .submittedAt(LocalDateTime.now())
                .build();

        grievance = grievanceRepository.save(grievance);

        // Record initial status
        recordStatusChange(grievance.getId(), null, GrievanceStatus.SUBMITTED,
                UUID.fromString(citizenId), "Complaint submitted");

        // Trigger AI processing asynchronously
        processWithAi(grievance);

        // Publish Kafka event
        publishEvent("grievance.submitted", grievance.getId().toString(), Map.of(
                "grievanceId", grievance.getId().toString(),
                "citizenId", citizenId,
                "title", grievance.getTitle(),
                "category", grievance.getCategory() != null ? grievance.getCategory() : "",
                "status", grievance.getStatus().name(),
                "timestamp", LocalDateTime.now().toString()
        ));

        return mapToResponse(grievance);
    }

    public Page<GrievanceResponse> getCitizenGrievances(String citizenId, Pageable pageable) {
        return grievanceRepository.findByCitizenId(UUID.fromString(citizenId), pageable)
                .map(this::mapToResponse);
    }

    public GrievanceResponse getGrievanceById(UUID grievanceId) {
        Grievance grievance = findGrievanceOrThrow(grievanceId);
        return mapToResponse(grievance);
    }

    @Transactional
    public GrievanceResponse submitFeedback(UUID grievanceId, String citizenId, FeedbackRequest request) {
        Grievance grievance = findGrievanceOrThrow(grievanceId);

        if (!grievance.getCitizenId().toString().equals(citizenId)) {
            throw new InvalidOperationException("You can only give feedback on your own complaints");
        }

        GrievanceFeedback feedback = GrievanceFeedback.builder()
                .grievanceId(grievanceId)
                .citizenId(UUID.fromString(citizenId))
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        feedbackRepository.save(feedback);
        log.info("Feedback submitted for grievance: {}", grievanceId);
        return mapToResponse(grievance);
    }

    // ==================== OFFICER OPERATIONS ====================

    public Page<GrievanceResponse> getOfficerGrievances(String officerId, Pageable pageable) {
        return grievanceRepository.findByAssignedOfficerId(UUID.fromString(officerId), pageable)
                .map(this::mapToResponse);
    }

    public Page<GrievanceResponse> getReviewQueue(Pageable pageable) {
        return grievanceRepository.findByStatus(GrievanceStatus.PENDING_REVIEW, pageable)
                .map(this::mapToResponse);
    }

    @Transactional
    public GrievanceResponse updateStatus(UUID grievanceId, String officerId, UpdateStatusRequest request) {
        Grievance grievance = findGrievanceOrThrow(grievanceId);
        GrievanceStatus oldStatus = grievance.getStatus();

        validateStatusTransition(oldStatus, request.getStatus());

        grievance.setStatus(request.getStatus());

        if (request.getStatus() == GrievanceStatus.RESOLVED) {
            grievance.setResolvedAt(LocalDateTime.now());
        }

        grievance = grievanceRepository.save(grievance);

        recordStatusChange(grievanceId, oldStatus, request.getStatus(),
                UUID.fromString(officerId), request.getNotes());

        // Publish event
        publishEvent("grievance.status-changed", grievanceId.toString(), Map.of(
                "grievanceId", grievanceId.toString(),
                "oldStatus", oldStatus.name(),
                "newStatus", request.getStatus().name(),
                "officerId", officerId,
                "timestamp", LocalDateTime.now().toString()
        ));

        log.info("Grievance {} status changed: {} -> {}", grievanceId, oldStatus, request.getStatus());
        return mapToResponse(grievance);
    }

    @Transactional
    public GrievanceResponse assignGrievance(UUID grievanceId, String assignedBy, AssignRequest request) {
        Grievance grievance = findGrievanceOrThrow(grievanceId);

        grievance.setAssignedOfficerId(request.getOfficerId());
        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            grievance.setDepartment(dept);
            grievance.setSlaDeadline(LocalDateTime.now().plusHours(dept.getSlaHours()));
        }

        if (grievance.getStatus() == GrievanceStatus.PENDING_REVIEW ||
                grievance.getStatus() == GrievanceStatus.SUBMITTED ||
                grievance.getStatus() == GrievanceStatus.AI_PROCESSING) {
            GrievanceStatus oldStatus = grievance.getStatus();
            grievance.setStatus(GrievanceStatus.ASSIGNED);
            recordStatusChange(grievanceId, oldStatus, GrievanceStatus.ASSIGNED,
                    UUID.fromString(assignedBy), "Assigned to officer");
        }

        // If from review queue, mark as reviewed
        if (grievance.getRequiresHumanReview()) {
            grievance.setReviewedBy(UUID.fromString(assignedBy));
            grievance.setReviewedAt(LocalDateTime.now());
        }

        grievance = grievanceRepository.save(grievance);

        publishEvent("grievance.assigned", grievanceId.toString(), Map.of(
                "grievanceId", grievanceId.toString(),
                "officerId", request.getOfficerId().toString(),
                "assignedBy", assignedBy,
                "timestamp", LocalDateTime.now().toString()
        ));

        log.info("Grievance {} assigned to officer {}", grievanceId, request.getOfficerId());
        return mapToResponse(grievance);
    }

    @Transactional
    public GrievanceResponse escalateGrievance(UUID grievanceId, String officerId) {
        Grievance grievance = findGrievanceOrThrow(grievanceId);
        GrievanceStatus oldStatus = grievance.getStatus();

        grievance.setStatus(GrievanceStatus.ESCALATED);
        grievance = grievanceRepository.save(grievance);

        recordStatusChange(grievanceId, oldStatus, GrievanceStatus.ESCALATED,
                UUID.fromString(officerId), "Escalated by officer");

        publishEvent("grievance.escalated", grievanceId.toString(), Map.of(
                "grievanceId", grievanceId.toString(),
                "officerId", officerId,
                "previousStatus", oldStatus.name(),
                "timestamp", LocalDateTime.now().toString()
        ));

        log.info("Grievance {} escalated by officer {}", grievanceId, officerId);
        return mapToResponse(grievance);
    }

    @Transactional
    public GrievanceResponse overrideAiDecision(UUID grievanceId, String officerId, AiOverrideRequest request) {
        Grievance grievance = findGrievanceOrThrow(grievanceId);

        grievance.setIsAiOverridden(true);
        grievance.setOverrideJustification(request.getJustification());
        grievance.setOverrideBy(UUID.fromString(officerId));

        if (request.getCorrectedCategory() != null) {
            grievance.setCategory(request.getCorrectedCategory());
        }
        if (request.getCorrectedPriority() != null) {
            grievance.setPriority(request.getCorrectedPriority());
        }

        grievance = grievanceRepository.save(grievance);

        publishEvent("grievance.ai-override", grievanceId.toString(), Map.of(
                "grievanceId", grievanceId.toString(),
                "officerId", officerId,
                "justification", request.getJustification(),
                "correctedCategory", request.getCorrectedCategory() != null ? request.getCorrectedCategory() : "",
                "correctedPriority", request.getCorrectedPriority() != null ? request.getCorrectedPriority().name() : "",
                "timestamp", LocalDateTime.now().toString()
        ));

        log.info("AI override for grievance {} by officer {} — justification: {}",
                grievanceId, officerId, request.getJustification());
        return mapToResponse(grievance);
    }

    // ==================== AI PROCESSING ====================

    private void processWithAi(Grievance grievance) {
        try {
            grievance.setStatus(GrievanceStatus.AI_PROCESSING);
            grievanceRepository.save(grievance);

            // Classification
            AiServiceDto.ClassifyResponse classification = aiServiceClient
                    .classifyComplaint(grievance.getTitle(), grievance.getDescription());

            grievance.setAiCategory(classification.getCategory());
            grievance.setAiConfidence(BigDecimal.valueOf(classification.getConfidence()));
            grievance.setAiKeywords(String.join(", ", classification.getKeywords()));
            grievance.setAiExplanation(classification.getExplanation());

            if (grievance.getCategory() == null || grievance.getCategory().isEmpty()) {
                grievance.setCategory(classification.getCategory());
            }

            // Map to department
            if (classification.getSuggestedDepartment() != null) {
                departmentRepository.findByName(classification.getSuggestedDepartment())
                        .ifPresent(dept -> {
                            grievance.setDepartment(dept);
                            grievance.setSlaDeadline(LocalDateTime.now().plusHours(dept.getSlaHours()));
                        });
            }

            // Priority prediction
            AiServiceDto.PriorityResponse priorityResponse = aiServiceClient
                    .predictPriority(grievance.getTitle(), grievance.getDescription(), classification.getCategory());

            Priority aiPriority = Priority.valueOf(priorityResponse.getPriority().toUpperCase());
            grievance.setAiPriority(aiPriority);
            grievance.setAiPriorityScore(BigDecimal.valueOf(priorityResponse.getScore()));
            grievance.setPriority(aiPriority);

            // Duplicate detection
            AiServiceDto.DuplicateResponse duplicates = aiServiceClient
                    .detectDuplicates(grievance.getTitle(), grievance.getDescription());

            if (duplicates.isHasDuplicate() && !duplicates.getMatches().isEmpty()) {
                AiServiceDto.DuplicateMatch topMatch = duplicates.getMatches().get(0);
                grievance.setDuplicateOf(UUID.fromString(topMatch.getGrievanceId()));
                grievance.setSimilarityScore(BigDecimal.valueOf(topMatch.getSimilarityScore()));
            }

            // Human-in-the-loop decision
            if (classification.getConfidence() < CONFIDENCE_THRESHOLD) {
                grievance.setRequiresHumanReview(true);
                grievance.setHumanReviewReason(
                        "Low AI confidence: " + String.format("%.2f", classification.getConfidence()) +
                                " (threshold: " + CONFIDENCE_THRESHOLD + ")");
                grievance.setStatus(GrievanceStatus.PENDING_REVIEW);
                log.info("Grievance {} sent to human review queue (confidence: {})",
                        grievance.getId(), classification.getConfidence());
            } else {
                grievance.setStatus(GrievanceStatus.ASSIGNED);
            }

            grievanceRepository.save(grievance);

        } catch (Exception e) {
            log.error("AI processing failed for grievance {}: {}", grievance.getId(), e.getMessage());
            grievance.setRequiresHumanReview(true);
            grievance.setHumanReviewReason("AI processing failed: " + e.getMessage());
            grievance.setStatus(GrievanceStatus.PENDING_REVIEW);
            grievanceRepository.save(grievance);
        }
    }

    // ==================== SLA MONITORING ====================

    @Scheduled(fixedRate = 300000) // Every 5 minutes
    @Transactional
    public void checkSlaBreaches() {
        List<GrievanceStatus> resolvedStatuses = List.of(
                GrievanceStatus.RESOLVED, GrievanceStatus.CLOSED);

        List<Grievance> breached = grievanceRepository.findSlaBreachedGrievances(
                LocalDateTime.now(), resolvedStatuses);

        for (Grievance g : breached) {
            g.setSlaBreached(true);
            grievanceRepository.save(g);

            publishEvent("grievance.sla-breach", g.getId().toString(), Map.of(
                    "grievanceId", g.getId().toString(),
                    "slaDeadline", g.getSlaDeadline().toString(),
                    "departmentId", g.getDepartment() != null ? g.getDepartment().getId().toString() : "",
                    "timestamp", LocalDateTime.now().toString()
            ));

            log.warn("SLA breached for grievance: {}", g.getId());
        }
    }

    // ==================== HELPERS ====================

    private void validateStatusTransition(GrievanceStatus from, GrievanceStatus to) {
        Map<GrievanceStatus, Set<GrievanceStatus>> validTransitions = Map.of(
                GrievanceStatus.SUBMITTED, Set.of(GrievanceStatus.AI_PROCESSING, GrievanceStatus.ASSIGNED),
                GrievanceStatus.AI_PROCESSING, Set.of(GrievanceStatus.PENDING_REVIEW, GrievanceStatus.ASSIGNED),
                GrievanceStatus.PENDING_REVIEW, Set.of(GrievanceStatus.ASSIGNED),
                GrievanceStatus.ASSIGNED, Set.of(GrievanceStatus.IN_PROGRESS),
                GrievanceStatus.IN_PROGRESS, Set.of(GrievanceStatus.ESCALATED, GrievanceStatus.RESOLVED),
                GrievanceStatus.ESCALATED, Set.of(GrievanceStatus.ASSIGNED),
                GrievanceStatus.RESOLVED, Set.of(GrievanceStatus.REOPENED, GrievanceStatus.CLOSED),
                GrievanceStatus.REOPENED, Set.of(GrievanceStatus.IN_PROGRESS)
        );

        Set<GrievanceStatus> allowed = validTransitions.getOrDefault(from, Set.of());
        if (!allowed.contains(to)) {
            throw new InvalidOperationException(
                    "Invalid status transition: " + from + " → " + to +
                            ". Allowed: " + allowed);
        }
    }

    private void recordStatusChange(UUID grievanceId, GrievanceStatus oldStatus,
                                    GrievanceStatus newStatus, UUID changedBy, String notes) {
        GrievanceStatusHistory history = GrievanceStatusHistory.builder()
                .grievanceId(grievanceId)
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .changedBy(changedBy)
                .notes(notes)
                .build();
        statusHistoryRepository.save(history);
    }

    private void publishEvent(String topic, String key, Map<String, String> payload) {
        try {
            kafkaTemplate.send(topic, key, payload);
        } catch (Exception e) {
            log.warn("Failed to publish event to {}: {}", topic, e.getMessage());
        }
    }

    private Grievance findGrievanceOrThrow(UUID id) {
        return grievanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Grievance not found: " + id));
    }

    private GrievanceResponse mapToResponse(Grievance g) {
        DepartmentResponse deptResponse = null;
        if (g.getDepartment() != null) {
            deptResponse = DepartmentResponse.builder()
                    .id(g.getDepartment().getId())
                    .name(g.getDepartment().getName())
                    .description(g.getDepartment().getDescription())
                    .slaHours(g.getDepartment().getSlaHours())
                    .isActive(g.getDepartment().getIsActive())
                    .build();
        }

        return GrievanceResponse.builder()
                .id(g.getId())
                .citizenId(g.getCitizenId())
                .title(g.getTitle())
                .description(g.getDescription())
                .category(g.getCategory())
                .status(g.getStatus())
                .priority(g.getPriority())
                .department(deptResponse)
                .assignedOfficerId(g.getAssignedOfficerId())
                .aiCategory(g.getAiCategory())
                .aiConfidence(g.getAiConfidence())
                .aiPriority(g.getAiPriority())
                .aiPriorityScore(g.getAiPriorityScore())
                .aiKeywords(g.getAiKeywords())
                .aiExplanation(g.getAiExplanation())
                .isAiOverridden(g.getIsAiOverridden())
                .overrideJustification(g.getOverrideJustification())
                .requiresHumanReview(g.getRequiresHumanReview())
                .humanReviewReason(g.getHumanReviewReason())
                .reviewedBy(g.getReviewedBy())
                .reviewedAt(g.getReviewedAt())
                .duplicateOf(g.getDuplicateOf())
                .similarityScore(g.getSimilarityScore())
                .slaDeadline(g.getSlaDeadline())
                .slaBreached(g.getSlaBreached())
                .submittedAt(g.getSubmittedAt())
                .resolvedAt(g.getResolvedAt())
                .createdAt(g.getCreatedAt())
                .updatedAt(g.getUpdatedAt())
                .build();
    }
}
