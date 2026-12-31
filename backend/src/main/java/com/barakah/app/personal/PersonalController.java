package com.barakah.app.personal;

import com.barakah.app.auth.AppUser;
import com.barakah.app.auth.UserRepository;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/personal")
public class PersonalController {

 private static final ZoneId APP_ZONE = ZoneId.of("Asia/Kolkata");
 private static final LocalDate LAUNCH_DATE =
         LocalDate.of(2026, 12, 31);

 public record CreateHabit(
         @NotBlank @Size(max = 100) String name,
         String description,
         PersonalHabit.HabitType type,
         LocalDate startDate,
         LocalDate targetDate
 ) {}

 public record Checkin(
         @NotNull LocalDate date,
         boolean successful,
         String note
 ) {}

 private final PersonalRepository habits;
 private final CheckinRepository checks;
 private final UserRepository users;

 public PersonalController(
         PersonalRepository habits,
         CheckinRepository checks,
         UserRepository users
 ) {
  this.habits = habits;
  this.checks = checks;
  this.users = users;
 }

 private LocalDate today() {
  return LocalDate.now(APP_ZONE);
 }

 private AppUser user(Authentication authentication) {
  return users.findByEmailIgnoreCase(authentication.getName())
          .orElseThrow();
 }

 private void validateTrackingDate(LocalDate date) {
  LocalDate today = today();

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

  if (date.isBefore(today.minusDays(6))) {
   throw new ResponseStatusException(
           HttpStatus.BAD_REQUEST,
           "You can only log entries for the last 7 calendar days."
   );
  }
 }

 @PostMapping("/habits")
 public Object create(
         Authentication authentication,
         @Valid @RequestBody CreateHabit request
 ) {
  LocalDate startDate = request.startDate() == null
          ? LAUNCH_DATE
          : request.startDate();

  if (startDate.isBefore(LAUNCH_DATE) || startDate.isAfter(today())) {
   throw new ResponseStatusException(
           HttpStatus.BAD_REQUEST,
           "Habit start date must be between 1 January 2027 and today."
   );
  }

  PersonalHabit habit = new PersonalHabit();

  habit.user = user(authentication);
  habit.name = request.name();
  habit.description = request.description();
  habit.type = request.type() == null
          ? PersonalHabit.HabitType.BUILD
          : request.type();
  habit.startDate = startDate;
  habit.targetDate = request.targetDate();

  return dto(habits.save(habit));
 }

 @GetMapping("/habits")
 public Object list(Authentication authentication) {
  return habits
          .findByUserIdOrderByCreatedAtDesc(user(authentication).id)
          .stream()
          .map(this::dto)
          .toList();
 }

 @PutMapping("/habits/{id}")
 public Object update(
         Authentication authentication,
         @PathVariable Long id,
         @Valid @RequestBody CreateHabit request
 ) {
  PersonalHabit habit = owned(authentication, id);

  habit.name = request.name();
  habit.description = request.description();

  if (request.type() != null) {
   habit.type = request.type();
  }

  habit.targetDate = request.targetDate();

  return dto(habits.save(habit));
 }

 @DeleteMapping("/habits/{id}")
 public void delete(
         Authentication authentication,
         @PathVariable Long id
 ) {
  habits.delete(owned(authentication, id));
 }

 @PutMapping("/habits/{id}/checkins")
 public Object checkin(
         Authentication authentication,
         @PathVariable Long id,
         @Valid @RequestBody Checkin request
 ) {
  PersonalHabit habit = owned(authentication, id);

  validateTrackingDate(request.date());

  if (request.date().isBefore(habit.startDate)) {
   throw new ResponseStatusException(
           HttpStatus.BAD_REQUEST,
           "You cannot log a habit before its start date."
   );
  }

  HabitCheckin checkin = checks
          .findByHabitIdAndCheckDate(id, request.date())
          .orElseGet(HabitCheckin::new);

  checkin.habit = habit;
  checkin.checkDate = request.date();
  checkin.successful = request.successful();
  checkin.note = request.note();

  checks.save(checkin);

  return progress(habit);
 }

 @GetMapping("/habits/{id}/progress")
 public Object progressEndpoint(
         Authentication authentication,
         @PathVariable Long id
 ) {
  return progress(owned(authentication, id));
 }

 private PersonalHabit owned(Authentication authentication, Long id) {
  return habits
          .findByIdAndUserId(id, user(authentication).id)
          .orElseThrow(() ->
                  new java.util.NoSuchElementException("Habit not found")
          );
 }

 private Map<String, Object> dto(PersonalHabit habit) {
  return progress(habit);
 }

 private Map<String, Object> progress(PersonalHabit habit) {
  LocalDate today = today();

  LocalDate trackingStart = habit.startDate.isBefore(LAUNCH_DATE)
          ? LAUNCH_DATE
          : habit.startDate;

  List<HabitCheckin> all =
          checks.findByHabitIdOrderByCheckDateAsc(habit.id);

  Set<LocalDate> successfulDates = new HashSet<>();
  List<Map<String, Object>> log = new ArrayList<>();

  for (HabitCheckin checkin : all) {
   log.add(Map.of(
           "date", checkin.checkDate,
           "successful", checkin.successful,
           "note", checkin.note == null ? "" : checkin.note
   ));

   if (checkin.successful
           && !checkin.checkDate.isBefore(trackingStart)
           && !checkin.checkDate.isAfter(today)) {
    successfulDates.add(checkin.checkDate);
   }
  }

  // Current consecutive streak ending today.
  int currentStreak = 0;
  LocalDate cursor = today;

  while (!cursor.isBefore(trackingStart)
          && successfulDates.contains(cursor)) {
   currentStreak++;
   cursor = cursor.minusDays(1);
  }

  // Longest consecutive streak since the habit started.
  int longestStreak = 0;
  int run = 0;
  LocalDate previous = null;

  List<LocalDate> sortedDates = successfulDates.stream()
          .sorted()
          .toList();

  for (LocalDate date : sortedDates) {
   if (previous != null && previous.plusDays(1).equals(date)) {
    run++;
   } else {
    run = 1;
   }

   longestStreak = Math.max(longestStreak, run);
   previous = date;
  }

  int daysTracked = today.isBefore(trackingStart)
          ? 0
          : (int) ChronoUnit.DAYS.between(trackingStart, today) + 1;

  long successfulDays = successfulDates.size();

  int completionPercent = daysTracked == 0
          ? 0
          : (int) Math.round(
          successfulDays * 100.0 / daysTracked
  );

  Map<String, Object> result = new LinkedHashMap<>();

  result.put("id", habit.id);
  result.put("name", habit.name);
  result.put(
          "description",
          habit.description == null ? "" : habit.description
  );
  result.put("type", habit.type);
  result.put("startDate", habit.startDate);
  result.put(
          "targetDate",
          habit.targetDate == null ? "" : habit.targetDate
  );
  result.put("active", habit.active);
  result.put("currentStreak", currentStreak);
  result.put("longestStreak", longestStreak);
  result.put("successfulDays", successfulDays);
  result.put("daysTracked", daysTracked);
  result.put("completionPercent", completionPercent);
  result.put("checkins", log);

  return result;
 }
}