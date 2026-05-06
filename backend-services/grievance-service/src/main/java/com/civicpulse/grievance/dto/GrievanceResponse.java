package com.civicpulse.grievance.dto;

import com.civicpulse.grievance.entity.GrievanceStatus;
import com.civicpulse.grievance.entity.Priority;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GrievanceResponse {
    private UUID id;
    private UUID citizenId;
    private String title;
    private String description;
    private String category;
    private GrievanceStatus status;
    private Priority priority;
    private DepartmentResponse department;
    private UUID assignedOfficerId;

    // AI fields
    private String aiCategory;
    private BigDecimal aiConfidence;
    private Priority aiPriority;
    private BigDecimal aiPriorityScore;
    private String aiKeywords;
    private String aiExplanation;
    private Boolean isAiOverridden;
    private String overrideJustification;

    // Human review
    private Boolean requiresHumanReview;
    private String humanReviewReason;
    private UUID reviewedBy;
    private LocalDateTime reviewedAt;

    // Duplicate
    private UUID duplicateOf;
    private BigDecimal similarityScore;

    // SLA
    private LocalDateTime slaDeadline;
    private Boolean slaBreached;

    // Timestamps
    private LocalDateTime submittedAt;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
