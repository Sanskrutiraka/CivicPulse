package com.civicpulse.analytics.controller;

import com.civicpulse.analytics.dto.DashboardMetrics;
import com.civicpulse.analytics.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardMetrics> getDashboard() {
        return ResponseEntity.ok(analyticsService.getDashboardMetrics());
    }
}
