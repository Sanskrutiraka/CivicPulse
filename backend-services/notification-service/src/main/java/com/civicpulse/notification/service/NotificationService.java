package com.civicpulse.notification.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    // In production, inject JavaMailSender and use Thymeleaf templates
    // For now, we log notifications (easily extensible)

    public void sendGrievanceSubmittedNotification(String grievanceId, String citizenId, String title) {
        log.info("📧 [NOTIFICATION] Grievance submitted - ID: {}, Citizen: {}, Title: {}",
                grievanceId, citizenId, title);
        log.info("   → Email would be sent to citizen confirming complaint registration");
        log.info("   → SMS notification queued");
    }

    public void sendStatusChangeNotification(String grievanceId, String oldStatus, String newStatus) {
        log.info("📧 [NOTIFICATION] Status changed - Grievance: {}, {} → {}",
                grievanceId, oldStatus, newStatus);
        log.info("   → Email notification sent to citizen about status update");
    }

    public void sendAssignmentNotification(String grievanceId, String officerId) {
        log.info("📧 [NOTIFICATION] Grievance assigned - ID: {}, Officer: {}",
                grievanceId, officerId);
        log.info("   → Email sent to officer about new assignment");
    }

    public void sendEscalationNotification(String grievanceId, String officerId) {
        log.info("📧 [NOTIFICATION] Grievance escalated - ID: {}, By Officer: {}",
                grievanceId, officerId);
        log.info("   → Email sent to department head about escalation");
    }

    public void sendSlaBreachNotification(String grievanceId, String departmentId) {
        log.info("🚨 [NOTIFICATION] SLA BREACH - Grievance: {}, Department: {}",
                grievanceId, departmentId);
        log.info("   → URGENT email sent to department head and admin");
    }

    public void sendResolutionNotification(String grievanceId) {
        log.info("✅ [NOTIFICATION] Grievance resolved - ID: {}", grievanceId);
        log.info("   → Email sent to citizen with feedback request link");
    }
}
