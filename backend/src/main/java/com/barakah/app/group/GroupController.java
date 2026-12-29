package com.barakah.app.group;

import com.barakah.app.auth.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.time.*;
import java.util.*;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/group")
public class GroupController {
    public record EntryRequest(@NotNull LocalDate entryDate, @Min(0) @Max(5) int prayer, boolean quran,
                               boolean exercise, boolean reading, boolean chores, boolean sleptAfterFajr,
                               LocalTime dayStarted, LocalTime dayEnded, String notes) {
    }

    private final GroupRepository entries;
    private final UserRepository users;

    public GroupController(GroupRepository e, UserRepository u) {
        entries = e;
        users = u;
    }

    private AppUser user(Authentication a) {
        return users.findByEmailIgnoreCase(a.getName()).orElseThrow();
    }

    private Map<String, Object> dto(GroupEntry e) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", e.id);
        m.put("entryDate", e.entryDate);
        m.put("prayer", e.prayer);
        m.put("quran", e.quran);
        m.put("exercise", e.exercise);
        m.put("reading", e.reading);
        m.put("chores", e.chores);
        m.put("sleptAfterFajr", e.sleptAfterFajr);
        m.put("dayStarted", e.dayStarted == null ? "" : e.dayStarted.toString());
        m.put("dayEnded", e.dayEnded == null ? "" : e.dayEnded.toString());
        m.put("notes", e.notes == null ? "" : e.notes);
        m.put("points", e.getPoints());
        return m;
    }

    @PutMapping("/entries")
    public Object save(Authentication a, @Valid @RequestBody EntryRequest r) {
        AppUser u = user(a);
        GroupEntry e = entries.findByUserIdAndEntryDate(u.id, r.entryDate()).orElseGet(GroupEntry::new);
        e.user = u;
        e.entryDate = r.entryDate();
        e.prayer = r.prayer();
        e.quran = r.quran();
        e.exercise = r.exercise();
        e.reading = r.reading();
        e.chores = r.chores();
        e.sleptAfterFajr = r.sleptAfterFajr();
        e.dayStarted = r.dayStarted();
        e.dayEnded = r.dayEnded();
        e.notes = r.notes();
        return dto(entries.save(e));
    }

    @GetMapping("/entries")
    public Object mine(Authentication a) {
        return entries.findByUserIdOrderByEntryDateDesc(user(a).id).stream().map(this::dto).toList();
    }

    @GetMapping("/leaderboard")
    public Object board(@RequestParam(defaultValue = "month") String period) {
        LocalDate end = LocalDate.now(), start = period.equals("year") ? end.withDayOfYear(1) : end.withDayOfMonth(1);
        return entries.leaderboard(start, end).stream().map(x -> Map.of("userId", x[0], "name", x[1], "points", x[2], "days", x[3])).toList();
    }
}