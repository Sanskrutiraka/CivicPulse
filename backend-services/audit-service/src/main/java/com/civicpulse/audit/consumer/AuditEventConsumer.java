package com.civicpulse.audit.consumer;

import com.civicpulse.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class AuditEventConsumer {

    private final AuditService auditService;

    @KafkaListener(topics = "grievance.submitted", groupId = "audit-service")
    public void handleGrievanceSubmitted(Map<String, String> event) {
        log.debug("Audit: grievance.submitted - {}", event);
        auditService.createAuditLog("GRIEVANCE", event.get("grievanceId"),
                "SUBMITTED", event.get("citizenId"), "CITIZEN",
                null, Map.of("title", event.getOrDefault("title", ""),
                        "category", event.getOrDefault("category", "")),
                Map.of("source", "kafka", "topic", "grievance.submitted"));
    }

    @KafkaListener(topics = "grievance.status-changed", groupId = "audit-service")
    public void handleStatusChanged(Map<String, String> event) {
        log.debug("Audit: grievance.status-changed - {}", event);
        auditService.createAuditLog("GRIEVANCE", event.get("grievanceId"),
                "STATUS_CHANGED", event.get("officerId"), "OFFICER",
                Map.of("status", event.getOrDefault("oldStatus", "")),
                Map.of("status", event.getOrDefault("newStatus", "")),
                Map.of("source", "kafka"));
    }

    @KafkaListener(topics = "grievance.assigned", groupId = "audit-service")
    public void handleGrievanceAssigned(Map<String, String> event) {
        log.debug("Audit: grievance.assigned - {}", event);
        auditService.createAuditLog("GRIEVANCE", event.get("grievanceId"),
                "ASSIGNED", event.get("assignedBy"), "OFFICER",
                null, Map.of("assignedTo", event.getOrDefault("officerId", "")),
                Map.of("source", "kafka"));
    }

    @KafkaListener(topics = "grievance.escalated", groupId = "audit-service")
    public void handleGrievanceEscalated(Map<String, String> event) {
        log.debug("Audit: grievance.escalated - {}", event);
        auditService.createAuditLog("GRIEVANCE", event.get("grievanceId"),
                "ESCALATED", event.get("officerId"), "OFFICER",
                Map.of("previousStatus", event.getOrDefault("previousStatus", "")),
                Map.of("status", "ESCALATED"),
                Map.of("source", "kafka"));
    }

    @KafkaListener(topics = "grievance.ai-override", groupId = "audit-service")
    public void handleAiOverride(Map<String, String> event) {
        log.debug("Audit: grievance.ai-override - {}", event);
        auditService.createAuditLog("GRIEVANCE", event.get("grievanceId"),
                "AI_OVERRIDE", event.get("officerId"), "OFFICER",
                null, Map.of(
                        "justification", event.getOrDefault("justification", ""),
                        "correctedCategory", event.getOrDefault("correctedCategory", ""),
                        "correctedPriority", event.getOrDefault("correctedPriority", "")),
                Map.of("source", "kafka", "humanInTheLoop", "true"));
    }

    @KafkaListener(topics = "user.registered", groupId = "audit-service")
    public void handleUserRegistered(Map<String, String> event) {
        log.debug("Audit: user.registered - {}", event);
        auditService.createAuditLog("USER", event.get("userId"),
                "REGISTERED", event.get("userId"), event.getOrDefault("role", "CITIZEN"),
                null, Map.of("email", event.getOrDefault("email", "")),
                Map.of("source", "kafka"));
    }

    @KafkaListener(topics = "user.role-changed", groupId = "audit-service")
    public void handleRoleChanged(Map<String, String> event) {
        log.debug("Audit: user.role-changed - {}", event);
        auditService.createAuditLog("USER", event.get("userId"),
                "ROLE_CHANGED", event.get("userId"), "ADMIN",
                Map.of("role", event.getOrDefault("oldRole", "")),
                Map.of("role", event.getOrDefault("newRole", "")),
                Map.of("source", "kafka"));
    }
}
