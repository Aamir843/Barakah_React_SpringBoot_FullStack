package com.barakah.app.personal;

import java.time.LocalDate;
import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CheckinRepository extends JpaRepository<HabitCheckin, Long> {
    Optional<HabitCheckin> findByHabitIdAndCheckDate(Long id, LocalDate date);

    List<HabitCheckin> findByHabitIdOrderByCheckDateAsc(Long id);
}