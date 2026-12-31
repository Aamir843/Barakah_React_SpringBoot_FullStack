package com.barakah.app.group;

import com.barakah.app.auth.AppUser;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(
        name = "group_entries",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"user_id", "entry_date"}
        )
)
public class GroupEntry {

 @Id
 @GeneratedValue(strategy = GenerationType.IDENTITY)
 public Long id;

 @ManyToOne(optional = false)
 @JoinColumn(name = "user_id")
 public AppUser user;

 @Column(name = "entry_date", nullable = false)
 public LocalDate entryDate;

 public int prayer;

 public boolean fajr;
 public boolean quran;
 public boolean exercise;
 public boolean reading;
 public boolean chores;
 public boolean sleptAfterFajr;

 public LocalTime dayStarted;
 public LocalTime dayEnded;

 @Column(length = 1000)
 public String notes;

 @Column(name = "leaderboard_eligible", nullable = false)
 public boolean leaderboardEligible = false;

 public int getPoints() {
  return prayer
          + (fajr ? 5 : 0)
          + (quran ? 5 : 0)
          + (exercise ? 5 : 0)
          + (reading ? 5 : 0);
 }
}