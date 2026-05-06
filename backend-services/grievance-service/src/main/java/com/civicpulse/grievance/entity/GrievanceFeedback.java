package com.civicpulse.grievance.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "grievance_feedback")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GrievanceFeedback {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "grievance_id", nullable = false)
    private UUID grievanceId;

    @Column(name = "citizen_id", nullable = false)
    private UUID citizenId;

    @Column
    private Integer rating;

    @Column(columnDefinition = "TEXT")
    private String comment;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
