package com.civicpulse.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationEvent {
    private String type;
    private String recipientEmail;
    private String recipientName;
    private String subject;
    private String grievanceId;
    private String grievanceTitle;
    private String oldStatus;
    private String newStatus;
    private String message;
}
