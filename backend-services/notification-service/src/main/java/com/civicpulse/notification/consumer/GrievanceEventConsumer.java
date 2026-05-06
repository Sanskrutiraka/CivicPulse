package com.civicpulse.notification.consumer;

import com.civicpulse.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class GrievanceEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "grievance.submitted", groupId = "notification-service")
    public void handleGrievanceSubmitted(Map<String, String> event) {
        log.info("Received grievance.submitted event: {}", event);
        notificationService.sendGrievanceSubmittedNotification(
                event.get("grievanceId"),
                event.get("citizenId"),
                event.get("title")
        );
    }

    @KafkaListener(topics = "grievance.status-changed", groupId = "notification-service")
    public void handleStatusChanged(Map<String, String> event) {
        log.info("Received grievance.status-changed event: {}", event);
        notificationService.sendStatusChangeNotification(
                event.get("grievanceId"),
                event.get("oldStatus"),
                event.get("newStatus")
        );
    }

    @KafkaListener(topics = "grievance.assigned", groupId = "notification-service")
    public void handleGrievanceAssigned(Map<String, String> event) {
        log.info("Received grievance.assigned event: {}", event);
        notificationService.sendAssignmentNotification(
                event.get("grievanceId"),
                event.get("officerId")
        );
    }

    @KafkaListener(topics = "grievance.escalated", groupId = "notification-service")
    public void handleGrievanceEscalated(Map<String, String> event) {
        log.info("Received grievance.escalated event: {}", event);
        notificationService.sendEscalationNotification(
                event.get("grievanceId"),
                event.get("officerId")
        );
    }

    @KafkaListener(topics = "grievance.sla-breach", groupId = "notification-service")
    public void handleSlaBreach(Map<String, String> event) {
        log.info("Received grievance.sla-breach event: {}", event);
        notificationService.sendSlaBreachNotification(
                event.get("grievanceId"),
                event.get("departmentId")
        );
    }

    @KafkaListener(topics = "grievance.resolved", groupId = "notification-service")
    public void handleGrievanceResolved(Map<String, String> event) {
        log.info("Received grievance.resolved event: {}", event);
        notificationService.sendResolutionNotification(event.get("grievanceId"));
    }
}
