package com.civicpulse.user.repository;

import com.civicpulse.user.entity.Role;
import com.civicpulse.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRole(Role role);
    List<User> findByDepartmentId(UUID departmentId);
    List<User> findByRoleAndDepartmentId(Role role, UUID departmentId);
}
