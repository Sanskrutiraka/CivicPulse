package com.civicpulse.audit.service;

import com.civicpulse.audit.dto.AuditLogResponse;
import com.civicpulse.audit.entity.AuditLog;
import com.civicpulse.audit.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void createAuditLog(String entityType, String entityId, String action,
                                String actorId, String actorRole,
                                Map<String, Object> oldValue, Map<String, Object> newValue,
                                Map<String, Object> metadata) {
        AuditLog auditLog = AuditLog.builder()
                .entityType(entityType)
                .entityId(entityId)
                .action(action)
                .actorId(actorId)
                .actorRole(actorRole)
                .oldValue(oldValue)
                .newValue(newValue)
                .metadata(metadata)
                .build();

        auditLogRepository.save(auditLog);
        log.info("📋 Audit log created: {} {} on {}:{}",
                actorRole, action, entityType, entityId);
    }

    public Page<AuditLogResponse> getAllLogs(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(this::mapToResponse);
    }

    public Page<AuditLogResponse> getLogsByEntity(String entityId, Pageable pageable) {
        return auditLogRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(
                        "GRIEVANCE", entityId, pageable)
                .map(this::mapToResponse);
    }

    public Page<AuditLogResponse> getLogsByActor(String actorId, Pageable pageable) {
        return auditLogRepository.findByActorIdOrderByCreatedAtDesc(actorId, pageable)
                .map(this::mapToResponse);
    }

    private AuditLogResponse mapToResponse(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .action(log.getAction())
                .actorId(log.getActorId())
                .actorRole(log.getActorRole())
                .oldValue(log.getOldValue())
                .newValue(log.getNewValue())
                .metadata(log.getMetadata())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
