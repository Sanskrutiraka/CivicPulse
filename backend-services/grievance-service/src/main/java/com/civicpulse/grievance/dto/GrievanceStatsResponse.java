package com.civicpulse.grievance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GrievanceStatsResponse {
    private long total;
    private long submitted;
    private long aiProcessing;
    private long pendingReview;
    private long assigned;
    private long inProgress;
    private long escalated;
    private long resolved;
    private long rejected;
    private long closed;
    private long slaBreached;
    private Double avgResolutionDays;
    private Double slaComplianceRate;
    private Double avgFeedbackRating;
    private long feedbackCount;
    private Map<String, Long> byCategory;
    private Map<String, Long> byPriority;
}
