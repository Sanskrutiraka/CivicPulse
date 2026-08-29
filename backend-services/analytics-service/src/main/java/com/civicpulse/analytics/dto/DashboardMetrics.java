package com.civicpulse.analytics.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardMetrics {
    private long totalGrievances;
    private long pendingGrievances;
    private long openGrievances;
    private long assignedGrievances;
    private long inProgressGrievances;
    private long rejectedGrievances;
    private long resolvedGrievances;
    private long closedGrievances;
    private long escalatedGrievances;
    private long pendingReview;
    private double averageResolutionDays;
    private double escalationRate;
    private long slaBreachCount;
    private long withinSlaCount;
    private double slaComplianceRate;
    private double avgFeedbackRating;
    private long feedbackCount;
    private long aiOverrideCount;
    private Map<String, Long> grievancesByCategory;
    private Map<String, Long> grievancesByPriority;
    private Map<String, Long> grievancesByDepartment;
    private List<TrendPoint> dailyTrend;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TrendPoint {
        private String date;
        private long count;
    }
}
