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

        eventRepository.save(event);
        log.debug("Analytics event recorded: {} for grievance {}", eventType, eventData.get("grievanceId"));
    }

    public DashboardMetrics getDashboardMetrics() {
        long totalSubmitted = eventRepository.countByEventType("SUBMITTED");
        long totalResolved = eventRepository.countTotalResolutions();
        long totalEscalated = eventRepository.countByEventType("ESCALATED");
        long pendingReview = eventRepository.countByEventType("PENDING_REVIEW");
        long aiOverrides = eventRepository.countAiOverrides();

        Double avgResTime = eventRepository.getAverageResolutionTime();
        long slaMet = eventRepository.countSlaMetResolutions();

        double slaRate = totalResolved > 0 ? (double) slaMet / totalResolved * 100 : 0;

        // Category breakdown
        Map<String, Long> byCategory = eventRepository.countSubmittedByCategory().stream()
                .filter(row -> row[0] != null)
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> (Long) row[1],
                        (a, b) -> a,
                        LinkedHashMap::new
                ));

        // Priority breakdown
        Map<String, Long> byPriority = eventRepository.countSubmittedByPriority().stream()
                .filter(row -> row[0] != null)
                .collect(Collectors.toMap(
                        row -> (String) row[0],
                        row -> (Long) row[1],
                        (a, b) -> a,
                        LinkedHashMap::new
                ));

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
                .map(row -> DashboardMetrics.TrendPoint.builder()
                        .date(row[0].toString())
                        .count(((Number) row[1]).longValue())
                        .build())
                .collect(Collectors.toList());

        return DashboardMetrics.builder()
                .totalGrievances(totalSubmitted)
                .pendingGrievances(totalSubmitted - totalResolved)
                .resolvedGrievances(totalResolved)
                .escalatedGrievances(totalEscalated)
                .pendingReview(pendingReview)
                .averageResolutionTimeHours(avgResTime != null ? avgResTime : 0)
                .slaComplianceRate(slaRate)
                .aiOverrideCount(aiOverrides)
                .grievancesByCategory(byCategory)
                .grievancesByPriority(byPriority)
                .grievancesByDepartment(byDept)
                .dailyTrend(trend)
                .build();
    }
}
