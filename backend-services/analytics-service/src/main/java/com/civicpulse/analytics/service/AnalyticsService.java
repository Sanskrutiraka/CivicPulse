package com.civicpulse.analytics.service;

import com.civicpulse.analytics.dto.DashboardMetrics;
import com.civicpulse.analytics.entity.AnalyticsEvent;
import com.civicpulse.analytics.repository.AnalyticsEventRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalyticsService {

    private final AnalyticsEventRepository eventRepository;

    public void recordEvent(String eventType, Map<String, String> eventData) {
        AnalyticsEvent event = AnalyticsEvent.builder()
                .eventType(eventType)
                .grievanceId(eventData.get("grievanceId"))
                .departmentId(eventData.get("departmentId"))
                .officerId(eventData.get("officerId"))
                .category(eventData.get("category"))
                .priority(eventData.get("priority"))
                .metadata(new HashMap<>(eventData))
                .build();
                
        if (eventData.containsKey("resolutionTimeHours")) {
            try {
                event.setResolutionTimeHours(new java.math.BigDecimal(eventData.get("resolutionTimeHours")));
            } catch (Exception ignored) {}
        }
        if (eventData.containsKey("slaMet")) {
            event.setSlaMet(Boolean.parseBoolean(eventData.get("slaMet")));
        }

        eventRepository.save(event);
        log.debug("Analytics event recorded: {} for grievance {}", eventType, eventData.get("grievanceId"));
    }

    @lombok.Data
    public static class GrievanceStatsDto {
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

    public DashboardMetrics getDashboardMetrics() {
        GrievanceStatsDto stats = null;
        try {
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate();
            stats = restTemplate.getForObject("http://localhost:8082/api/grievances/stats", GrievanceStatsDto.class);
        } catch (Exception e) {
            log.error("Failed to fetch stats from grievance-service: {}", e.getMessage());
        }
        
        if (stats == null) {
            stats = new GrievanceStatsDto();
            stats.setByCategory(new HashMap<>());
            stats.setByPriority(new HashMap<>());
        }

        long aiOverrides = eventRepository.countAiOverrides();

        // Department breakdown
        Map<String, Long> byDept = eventRepository.countByDepartment().stream()
                .filter(row -> row[0] != null)
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> (Long) row[1],
                        (a, b) -> a,
                        LinkedHashMap::new
                ));

        // Daily trend (last 30 days)
        List<DashboardMetrics.TrendPoint> trend = eventRepository
                .getDailySubmissionTrend(LocalDateTime.now().minusDays(30)).stream()
                .map(row -> {
                    String dateStr = "";
                    if (row[0] != null) {
                        if (row[0] instanceof java.sql.Date) {
                            dateStr = ((java.sql.Date) row[0]).toLocalDate().toString();
                        } else if (row[0] instanceof java.sql.Timestamp) {
                            dateStr = ((java.sql.Timestamp) row[0]).toLocalDateTime().toLocalDate().toString();
                        } else if (row[0] instanceof java.time.LocalDate) {
                            dateStr = row[0].toString();
                        } else if (row[0] instanceof java.time.LocalDateTime) {
                            dateStr = ((java.time.LocalDateTime) row[0]).toLocalDate().toString();
                        } else {
                            String fullStr = row[0].toString();
                            dateStr = fullStr.length() >= 10 ? fullStr.substring(0, 10) : fullStr;
                        }
                    }
                    return DashboardMetrics.TrendPoint.builder()
                            .date(dateStr)
                            .count(((Number) row[1]).longValue())
                            .build();
                })
                .collect(Collectors.toList());

        long open = stats.getSubmitted() + stats.getAiProcessing() + stats.getPendingReview() + stats.getAssigned() + stats.getInProgress() + stats.getEscalated();

        return DashboardMetrics.builder()
                .totalGrievances(stats.getTotal())
                .pendingGrievances(open) // Alias
                .openGrievances(open)
                .assignedGrievances(stats.getAssigned())
                .inProgressGrievances(stats.getInProgress())
                .rejectedGrievances(stats.getRejected())
                .resolvedGrievances(stats.getResolved())
                .closedGrievances(stats.getClosed())
                .escalatedGrievances(stats.getEscalated())
                .pendingReview(stats.getPendingReview())
                .averageResolutionDays(stats.getAvgResolutionDays() != null ? stats.getAvgResolutionDays() : 0.0)
                .slaComplianceRate(stats.getSlaComplianceRate() != null ? stats.getSlaComplianceRate() : 0.0)
                .escalationRate(stats.getTotal() > 0 ? ((double) stats.getEscalated() / stats.getTotal()) * 100 : 0.0)
                .slaBreachCount(stats.getSlaBreached())
                .withinSlaCount(stats.getResolved() + stats.getClosed() - stats.getSlaBreached()) // approximate
                .avgFeedbackRating(stats.getAvgFeedbackRating() != null ? stats.getAvgFeedbackRating() : 0.0)
                .feedbackCount(stats.getFeedbackCount())
                .aiOverrideCount(aiOverrides)
                .grievancesByCategory(stats.getByCategory() != null ? stats.getByCategory() : new HashMap<>())
                .grievancesByPriority(stats.getByPriority() != null ? stats.getByPriority() : new HashMap<>())
                .grievancesByDepartment(byDept)
                .dailyTrend(trend)
                .build();
    }
}
