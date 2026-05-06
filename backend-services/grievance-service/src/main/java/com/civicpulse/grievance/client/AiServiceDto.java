package com.civicpulse.grievance.client;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class AiServiceDto {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ClassifyRequest {
        private String text;
        private String title;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ClassifyResponse {
        private String category;
        private double confidence;
        private List<String> keywords;
        private String explanation;
        private String suggestedDepartment;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PriorityRequest {
        private String text;
        private String title;
        private String category;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PriorityResponse {
        private String priority;
        private double score;
        private String explanation;
        private List<String> urgencyIndicators;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DuplicateRequest {
        private String text;
        private String title;
        private int topK;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DuplicateMatch {
        private String grievanceId;
        private double similarityScore;
        private String title;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DuplicateResponse {
        private boolean hasDuplicate;
        private List<DuplicateMatch> matches;
    }
}
