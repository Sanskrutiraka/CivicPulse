package com.civicpulse.grievance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FeedbackResponse {
    private UUID id;
    private UUID grievanceId;
    private UUID citizenId;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
