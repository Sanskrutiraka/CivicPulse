package com.civicpulse.analytics.repository;

import com.civicpulse.analytics.entity.AnalyticsEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface AnalyticsEventRepository extends JpaRepository<AnalyticsEvent, UUID> {

    long countByEventType(String eventType);

    @Query("SELECT a.category, COUNT(a) FROM AnalyticsEvent a WHERE a.eventType = 'SUBMITTED' GROUP BY a.category")
    List<Object[]> countSubmittedByCategory();

    @Query("SELECT a.priority, COUNT(a) FROM AnalyticsEvent a WHERE a.eventType = 'SUBMITTED' GROUP BY a.priority")
    List<Object[]> countSubmittedByPriority();

    @Query("SELECT a.departmentId, COUNT(a) FROM AnalyticsEvent a WHERE a.eventType = 'SUBMITTED' AND a.departmentId IS NOT NULL GROUP BY a.departmentId")
    List<Object[]> countByDepartment();

    @Query("SELECT AVG(a.resolutionTimeHours) FROM AnalyticsEvent a WHERE a.eventType = 'RESOLVED' AND a.resolutionTimeHours IS NOT NULL")
    Double getAverageResolutionTime();

    @Query("SELECT COUNT(a) FROM AnalyticsEvent a WHERE a.eventType = 'RESOLVED' AND a.slaMet = true")
    long countSlaMetResolutions();

    @Query("SELECT COUNT(a) FROM AnalyticsEvent a WHERE a.eventType = 'RESOLVED'")
    long countTotalResolutions();

    @Query("SELECT COUNT(a) FROM AnalyticsEvent a WHERE a.eventType = 'AI_OVERRIDE'")
    long countAiOverrides();

    @Query("SELECT a.eventType, COUNT(a) FROM AnalyticsEvent a WHERE a.createdAt >= :since GROUP BY a.eventType")
    List<Object[]> countEventsByTypeSince(@Param("since") LocalDateTime since);

    @Query(value = "SELECT DATE(created_at) as date, COUNT(*) as count FROM analytics_events WHERE event_type = 'SUBMITTED' AND created_at >= :since GROUP BY DATE(created_at) ORDER BY date", nativeQuery = true)
    List<Object[]> getDailySubmissionTrend(@Param("since") LocalDateTime since);
}
