package com.barakah.app.group;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface GroupRepository extends JpaRepository<GroupEntry, Long> {

    Optional<GroupEntry> findByUserIdAndEntryDate(
            Long userId,
            LocalDate date
    );

    List<GroupEntry> findByUserIdOrderByEntryDateDesc(Long userId);

    @Query("""
    SELECT
        e.user.id,
        e.user.name,
        SUM(
            e.prayer
            + CASE WHEN e.fajr = true THEN 5 ELSE 0 END
            + CASE WHEN e.quran = true THEN 5 ELSE 0 END
            + CASE WHEN e.exercise = true THEN 5 ELSE 0 END
            + CASE WHEN e.reading = true THEN 5 ELSE 0 END
        ),
        COUNT(e)
    FROM GroupEntry e
    WHERE e.entryDate BETWEEN :start AND :end
      AND e.leaderboardEligible = true
    GROUP BY e.user.id, e.user.name
    ORDER BY SUM(
        e.prayer
        + CASE WHEN e.fajr = true THEN 5 ELSE 0 END
        + CASE WHEN e.quran = true THEN 5 ELSE 0 END
        + CASE WHEN e.exercise = true THEN 5 ELSE 0 END
        + CASE WHEN e.reading = true THEN 5 ELSE 0 END
    ) DESC
""")
    List<Object[]> leaderboard(
            @Param("start") LocalDate start,
            @Param("end") LocalDate end
    );
}