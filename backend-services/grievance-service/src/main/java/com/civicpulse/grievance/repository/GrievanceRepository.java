package com.civicpulse.grievance.repository;

import com.civicpulse.grievance.entity.Grievance;
import com.civicpulse.grievance.entity.GrievanceStatus;
import com.civicpulse.grievance.entity.Priority;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface GrievanceRepository extends JpaRepository<Grievance, UUID> {
    
    Page<Grievance> findByCitizenId(UUID citizenId, Pageable pageable);
    
    Page<Grievance> findByAssignedOfficerId(UUID officerId, Pageable pageable);
    
    Page<Grievance> findByStatus(GrievanceStatus status, Pageable pageable);
    
    Page<Grievance> findByDepartmentId(UUID departmentId, Pageable pageable);
    
    List<Grievance> findByRequiresHumanReviewTrueAndStatus(GrievanceStatus status);
    
    @Query("SELECT g FROM Grievance g WHERE g.slaDeadline < :now AND g.slaBreached = false AND g.status NOT IN :resolvedStatuses")
    List<Grievance> findSlaBreachedGrievances(
            @Param("now") LocalDateTime now,
            @Param("resolvedStatuses") List<GrievanceStatus> resolvedStatuses);
    
    @Query("SELECT COUNT(g) FROM Grievance g WHERE g.department.id = :deptId AND g.status = :status")
    long countByDepartmentAndStatus(@Param("deptId") UUID departmentId, @Param("status") GrievanceStatus status);
    
    @Query("SELECT COUNT(g) FROM Grievance g WHERE g.status = :status")
    long countByStatus(@Param("status") GrievanceStatus status);
    
    @Query("SELECT g.category, COUNT(g) FROM Grievance g GROUP BY g.category")
    List<Object[]> countByCategory();

    @Query("SELECT g.priority, COUNT(g) FROM Grievance g GROUP BY g.priority")
    List<Object[]> countByPriority();

    @Query("SELECT COUNT(g) FROM Grievance g WHERE g.status IN :statuses")
    long countByStatuses(@Param("statuses") List<GrievanceStatus> statuses);

    @Query("SELECT COUNT(g) FROM Grievance g WHERE g.slaBreached = true")
    long countSlaBreached();

    @Query(value = "SELECT AVG(EXTRACT(EPOCH FROM (resolved_at - submitted_at)) / 86400) FROM grievances WHERE status IN ('RESOLVED', 'CLOSED') AND resolved_at IS NOT NULL", nativeQuery = true)
    Double getAverageResolutionDays();

    @Query("SELECT COUNT(g) FROM Grievance g WHERE g.status IN ('RESOLVED', 'CLOSED') AND g.slaBreached = false")
    long countSlaMetResolutions();
    
    @Query("SELECT COUNT(g) FROM Grievance g WHERE g.status IN ('RESOLVED', 'CLOSED')")
    long countTotalResolutions();
}
