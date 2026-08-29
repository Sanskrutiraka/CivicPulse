package com.civicpulse.analytics.consumer;

import com.civicpulse.analytics.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class AnalyticsEventConsumer {

    private final AnalyticsService analyticsService;

    @KafkaListener(topics = "grievance.submitted", groupId = "analytics-service")
    public void handleSubmitted(Map<String, String> event) {
        log.debug("Analytics: grievance.submitted");
        analyticsService.recordEvent("SUBMITTED", event);
    }

    @KafkaListener(topics = "grievance.status-changed", groupId = "analytics-service")
    public void handleStatusChanged(Map<String, String> event) {
        log.debug("Analytics: grievance.status-changed");
        String newStatus = event.get("newStatus");
        
        if ("RESOLVED".equals(newStatus)) {
            String submittedAtStr = event.get("submittedAt");
            String resolvedAtStr = event.get("resolvedAt");
            String slaBreachedStr = event.get("slaBreached");
            
            if (submittedAtStr != null && resolvedAtStr != null && !submittedAtStr.isEmpty() && !resolvedAtStr.isEmpty()) {
                try {
                    java.time.LocalDateTime sub = java.time.LocalDateTime.parse(submittedAtStr);
                    java.time.LocalDateTime res = java.time.LocalDateTime.parse(resolvedAtStr);
                    long hours = java.time.Duration.between(sub, res).toHours();
                    event.put("resolutionTimeHours", String.valueOf(hours));
                } catch (Exception e) {
                    log.error("Error parsing dates for resolution time: {}", e.getMessage());
                }
            }
            if (slaBreachedStr != null) {
                event.put("slaMet", String.valueOf(!Boolean.parseBoolean(slaBreachedStr)));
            }
        }
        
        analyticsService.recordEvent(newStatus, event);
    }

    @KafkaListener(topics = "grievance.category-updated", groupId = "analytics-service")
    public void handleCategoryUpdated(Map<String, String> event) {
        log.debug("Analytics: grievance.category-updated");
        analyticsService.recordEvent("CATEGORY_UPDATED", event);
    }

    @KafkaListener(topics = "grievance.escalated", groupId = "analytics-service")
    public void handleEscalated(Map<String, String> event) {
        log.debug("Analytics: grievance.escalated");
        analyticsService.recordEvent("ESCALATED", event);
    }

    @KafkaListener(topics = "grievance.ai-override", groupId = "analytics-service")
    public void handleAiOverride(Map<String, String> event) {
        log.debug("Analytics: grievance.ai-override");
        analyticsService.recordEvent("AI_OVERRIDE", event);
    }

    @KafkaListener(topics = "grievance.sla-breach", groupId = "analytics-service")
    public void handleSlaBreach(Map<String, String> event) {
        log.debug("Analytics: grievance.sla-breach");
        analyticsService.recordEvent("SLA_BREACH", event);
    }
}
