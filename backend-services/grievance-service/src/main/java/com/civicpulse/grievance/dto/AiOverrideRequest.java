package com.civicpulse.grievance.dto;

import com.civicpulse.grievance.entity.Priority;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiOverrideRequest {
    private String correctedCategory;
    private Priority correctedPriority;
    
    @NotBlank(message = "Justification is required for AI override")
    private String justification;
}
