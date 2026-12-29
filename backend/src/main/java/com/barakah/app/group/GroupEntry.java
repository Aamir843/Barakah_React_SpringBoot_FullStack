package com.barakah.app.group;
import com.barakah.app.auth.AppUser;import jakarta.persistence.*;import java.time.*;
@Entity @Table(name="group_entries",uniqueConstraints=@UniqueConstraint(columnNames={"user_id","entry_date"}))
public class GroupEntry{
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @ManyToOne(optional=false) @JoinColumn(name="user_id") public AppUser user;
 @Column(name="entry_date",nullable=false) public LocalDate entryDate;
 public int prayer;public boolean quran,exercise,reading,chores,sleptAfterFajr;
 public LocalTime dayStarted,dayEnded;@Column(length=1000) public String notes;
 public int getPoints(){return prayer+(quran?5:0)+(exercise?5:0)+(reading?5:0);}
}