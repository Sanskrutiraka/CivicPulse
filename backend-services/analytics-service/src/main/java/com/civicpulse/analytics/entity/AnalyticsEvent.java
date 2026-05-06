package com.civicpulse.analytics.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "analytics_events", indexes = {
        @Index(name = "idx_analytics_type", columnList = "eventType"),
        @Index(name = "idx_analytics_dept", columnList = "departmentId"),
        @Index(name = "idx_analytics_created", columnList = "createdAt")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnalyticsEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "event_type", nullable = false, length = 100)
    private String eventType;

    @Column(name = "grievance_id")
    private String grievanceId;

    @Column(name = "department_id")
    private String departmentId;

    @Column(name = "officer_id")
    private String officerId;

    @Column(length = 100)
    private String category;

    @Column(length = 20)
    private String priority;

    @Column(name = "resolution_time_hours")
    private BigDecimal resolutionTimeHours;

    @Column(name = "sla_met")
    private Boolean slaMet;

    @Column(name = "ai_accuracy")
    private Boolean aiAccuracy;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> metadata;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
