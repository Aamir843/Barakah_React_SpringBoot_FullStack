package com.barakah.app.personal;

import jakarta.persistence.*;

import java.time.*;

@Entity
@Table(name = "habit_checkins", uniqueConstraints = @UniqueConstraint(columnNames = {"habit_id", "check_date"}))
public class HabitCheckin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "habit_id")
    public PersonalHabit habit;
    @Column(name = "check_date", nullable = false)
    public LocalDate checkDate;
    public boolean successful;
    @Column(length = 500)
    public String note;
}