package com.civicpulse.grievance.client;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;

@Component
@RequiredArgsConstructor
@Slf4j
public class AiServiceClient {

    private final WebClient.Builder webClientBuilder;

    @Value("${ai-service.url}")
    private String aiServiceUrl;

    @Value("${ai-service.timeout:10}")
    private int timeoutSeconds;

    public AiServiceDto.ClassifyResponse classifyComplaint(String title, String text) {
        try {
            log.info("Calling AI service for classification");
            AiServiceDto.ClassifyRequest request = AiServiceDto.ClassifyRequest.builder()
                    .title(title)
                    .text(text)
                    .build();

            return webClientBuilder.build()
                    .post()
                    .uri(aiServiceUrl + "/api/ai/classify")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(AiServiceDto.ClassifyResponse.class)
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .onErrorResume(e -> {
                        log.error("AI classification failed: {}", e.getMessage());
                        return Mono.just(getFallbackClassification());
                    })
                    .block();
        } catch (Exception e) {
            log.error("AI classification call failed: {}", e.getMessage());
            return getFallbackClassification();
        }
    }

    public AiServiceDto.PriorityResponse predictPriority(String title, String text, String category) {
        try {
            log.info("Calling AI service for priority prediction");
            AiServiceDto.PriorityRequest request = AiServiceDto.PriorityRequest.builder()
                    .title(title)
                    .text(text)
                    .category(category)
                    .build();

            return webClientBuilder.build()
                    .post()
                    .uri(aiServiceUrl + "/api/ai/priority")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(AiServiceDto.PriorityResponse.class)
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .onErrorResume(e -> {
                        log.error("AI priority prediction failed: {}", e.getMessage());
                        return Mono.just(getFallbackPriority());
                    })
                    .block();
        } catch (Exception e) {
            log.error("AI priority call failed: {}", e.getMessage());
            return getFallbackPriority();
        }
    }

    public AiServiceDto.DuplicateResponse detectDuplicates(String title, String text) {
        try {
            log.info("Calling AI service for duplicate detection");
            AiServiceDto.DuplicateRequest request = AiServiceDto.DuplicateRequest.builder()
                    .title(title)
                    .text(text)
                    .topK(5)
                    .build();

            return webClientBuilder.build()
                    .post()
                    .uri(aiServiceUrl + "/api/ai/detect-duplicates")
                    .bodyValue(request)
                    .retrieve()
                    .bodyToMono(AiServiceDto.DuplicateResponse.class)
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .onErrorResume(e -> {
                        log.error("AI duplicate detection failed: {}", e.getMessage());
                        return Mono.just(AiServiceDto.DuplicateResponse.builder()
                                .hasDuplicate(false)
                                .matches(java.util.List.of())
                                .build());
                    })
                    .block();
        } catch (Exception e) {
            log.error("AI duplicate detection call failed: {}", e.getMessage());
            return AiServiceDto.DuplicateResponse.builder()
                    .hasDuplicate(false)
                    .matches(java.util.List.of())
                    .build();
        }
    }

    private AiServiceDto.ClassifyResponse getFallbackClassification() {
        return AiServiceDto.ClassifyResponse.builder()
                .category("UNCATEGORIZED")
                .confidence(0.0)
                .keywords(java.util.List.of())
                .explanation("AI service unavailable — manual classification required")
                .suggestedDepartment(null)
                .build();
    }

    private AiServiceDto.PriorityResponse getFallbackPriority() {
        return AiServiceDto.PriorityResponse.builder()
                .priority("MEDIUM")
                .score(0.5)
                .explanation("AI service unavailable — default priority assigned")
                .urgencyIndicators(java.util.List.of())
                .build();
    }
}
