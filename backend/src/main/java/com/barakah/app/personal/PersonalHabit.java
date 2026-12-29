package com.barakah.app.personal;
import com.barakah.app.auth.AppUser;import jakarta.persistence.*;import java.time.*;
@Entity @Table(name="personal_habits")
public class PersonalHabit{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @ManyToOne(optional=false) @JoinColumn(name="user_id") public AppUser user;
 @Column(nullable=false,length=100) public String name;
 @Column(length=500) public String description;
 @Enumerated(EnumType.STRING) public HabitType type=HabitType.BUILD;
 public LocalDate startDate=LocalDate.now();public LocalDate targetDate;
 public boolean active=true;public LocalDate createdAt=LocalDate.now();
 public enum HabitType{BUILD,QUIT}
}