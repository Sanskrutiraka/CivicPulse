package com.civicpulse.grievance.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AssignRequest {
    @NotNull(message = "Officer ID is required")
    private UUID officerId;
    
    private UUID departmentId;
}
