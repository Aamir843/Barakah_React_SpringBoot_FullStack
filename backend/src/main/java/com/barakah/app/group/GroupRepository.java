package com.barakah.app.group;

import java.time.LocalDate;
import java.util.*;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface GroupRepository extends JpaRepository<GroupEntry, Long> {
    Optional<GroupEntry> findByUserIdAndEntryDate(Long userId, LocalDate date);

    List<GroupEntry> findByUserIdOrderByEntryDateDesc(Long userId);

    @Query("select e.user.id,e.user.name,sum(e.prayer + case when e.quran=true then 5 else 0 end + case when e.exercise=true then 5 else 0 end + case when e.reading=true then 5 else 0 end),count(e) from GroupEntry e where e.entryDate between :start and :end group by e.user.id,e.user.name order by sum(e.prayer + case when e.quran=true then 5 else 0 end + case when e.exercise=true then 5 else 0 end + case when e.reading=true then 5 else 0 end) desc")
    List<Object[]> leaderboard(@Param("start") LocalDate start, @Param("end") LocalDate end);
}