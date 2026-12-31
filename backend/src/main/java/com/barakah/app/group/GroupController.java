package com.barakah.app.group;

import com.barakah.app.auth.AppUser;
import com.barakah.app.auth.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/group")
public class GroupController {

    private static final ZoneId APP_ZONE = ZoneId.of("Asia/Kolkata");
    private static final LocalDate LAUNCH_DATE =
            LocalDate.of(2026, 12, 31);

    public record EntryRequest(
            @NotNull LocalDate entryDate,
            @Min(0) @Max(5) int prayer,
            boolean fajr,
            boolean quran,
            boolean exercise,
            boolean reading,
            boolean chores,
            boolean sleptAfterFajr,
            LocalTime dayStarted,
            LocalTime dayEnded,
            String notes
    ) {}

    private final GroupRepository entries;
    private final UserRepository users;

    public GroupController(GroupRepository entries, UserRepository users) {
        this.entries = entries;
        this.users = users;
    }

    private LocalDate today() {
        return LocalDate.now(APP_ZONE);
    }

    private AppUser user(Authentication authentication) {
        return users.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow();
    }

    private void validateDate(LocalDate date) {
        LocalDate today = today();
        LocalDate earliestAllowed = today.minusDays(6);

        if (date.isBefore(LAUNCH_DATE)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Streako tracking starts on 1 January 2027."
            );
        }

        if (date.isAfter(today)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Future dates cannot be logged."
            );
        }

        if (date.isBefore(earliestAllowed)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can only log entries for the last 7 calendar days."
            );
        }
    }

    private Map<String, Object> dto(GroupEntry entry) {
        Map<String, Object> result = new LinkedHashMap<>();

        result.put("id", entry.id);
        result.put("entryDate", entry.entryDate);
        result.put("fajr", entry.fajr);
        result.put("prayer", entry.prayer);
        result.put("quran", entry.quran);
        result.put("exercise", entry.exercise);
        result.put("reading", entry.reading);
        result.put("chores", entry.chores);
        result.put("sleptAfterFajr", entry.sleptAfterFajr);
        result.put(
                "dayStarted",
                entry.dayStarted == null ? "" : entry.dayStarted.toString()
        );
        result.put(
                "dayEnded",
                entry.dayEnded == null ? "" : entry.dayEnded.toString()
        );
        result.put("notes", entry.notes == null ? "" : entry.notes);
        result.put("points", entry.getPoints());

        return result;
    }

    @PutMapping("/entries")
    public Object save(
            Authentication authentication,
            @Valid @RequestBody EntryRequest request
    ) {
        // Validate the selected date.
        validateDate(request.entryDate());

        AppUser currentUser = user(authentication);

        // Find existing entry or create a new one.
        GroupEntry entry = entries
                .findByUserIdAndEntryDate(
                        currentUser.id,
                        request.entryDate()
                )
                .orElseGet(GroupEntry::new);

        entry.user = currentUser;
        entry.entryDate = request.entryDate();
        entry.fajr = request.fajr();
        entry.prayer = request.prayer();
        entry.quran = request.quran();
        entry.exercise = request.exercise();
        entry.reading = request.reading();
        entry.chores = request.chores();
        entry.sleptAfterFajr = request.sleptAfterFajr();

        entry.dayStarted = request.dayStarted();
        entry.dayEnded = request.dayEnded();
        entry.notes = request.notes();

        // All valid entries earn leaderboard points,
        // including backdated entries.
        entry.leaderboardEligible = true;

        return dto(entries.save(entry));
    }

    @GetMapping("/entries")
    public Object mine(Authentication authentication) {
        return entries
                .findByUserIdOrderByEntryDateDesc(user(authentication).id)
                .stream()
                .map(this::dto)
                .toList();
    }

    @GetMapping("/leaderboard")
    public Object board(
            @RequestParam(defaultValue = "month") String period
    ) {
        LocalDate end = today();

        LocalDate start;

        if ("year".equalsIgnoreCase(period)) {
            start = end.withDayOfYear(1);
        } else {
            start = end.withDayOfMonth(1);
        }

        // The leaderboard must never include dates before launch.
        if (start.isBefore(LAUNCH_DATE)) {
            start = LAUNCH_DATE;
        }

        return entries.leaderboard(start, end)
                .stream()
                .map(row -> Map.of(
                        "userId", row[0],
                        "name", row[1],
                        "points", row[2],
                        "days", row[3]
                ))
                .toList();
    }
}