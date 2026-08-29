package com.civicpulse.grievance.repository;

import com.civicpulse.grievance.entity.GrievanceFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface FeedbackRepository extends JpaRepository<GrievanceFeedback, UUID> {
    Optional<GrievanceFeedback> findByGrievanceIdAndCitizenId(UUID grievanceId, UUID citizenId);

    java.util.List<GrievanceFeedback> findByGrievanceId(UUID grievanceId);

    org.springframework.data.domain.Page<GrievanceFeedback> findAllByOrderByCreatedAtDesc(
            org.springframework.data.domain.Pageable pageable);

    @Query("SELECT AVG(f.rating) FROM GrievanceFeedback f")
    Double findAverageRating();
}
