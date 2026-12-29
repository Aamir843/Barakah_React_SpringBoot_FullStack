package com.barakah.app.personal;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PersonalRepository extends JpaRepository<PersonalHabit, Long> {
    List<PersonalHabit> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<PersonalHabit> findByIdAndUserId(Long id, Long userId);
}