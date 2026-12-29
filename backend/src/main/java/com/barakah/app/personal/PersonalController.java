package com.barakah.app.personal;
import com.barakah.app.auth.*;import jakarta.validation.Valid;import jakarta.validation.constraints.*;import java.time.*;import java.util.*;
import org.springframework.security.core.Authentication;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/personal")
public class PersonalController{
 public record CreateHabit(@NotBlank @Size(max=100)String name,String description,PersonalHabit.HabitType type,LocalDate startDate,LocalDate targetDate){}
 public record Checkin(@NotNull LocalDate date,boolean successful,String note){}
 private final PersonalRepository habits;private final CheckinRepository checks;private final UserRepository users;
 public PersonalController(PersonalRepository h,CheckinRepository c,UserRepository u){habits=h;checks=c;users=u;}
 private AppUser user(Authentication a){return users.findByEmailIgnoreCase(a.getName()).orElseThrow();}
 @PostMapping("/habits")public Object create(Authentication a,@Valid @RequestBody CreateHabit r){PersonalHabit h=new PersonalHabit();h.user=user(a);h.name=r.name();h.description=r.description();h.type=r.type()==null?PersonalHabit.HabitType.BUILD:r.type();h.startDate=r.startDate()==null?LocalDate.now():r.startDate();h.targetDate=r.targetDate();return dto(habits.save(h));}
 @GetMapping("/habits")public Object list(Authentication a){return habits.findByUserIdOrderByCreatedAtDesc(user(a).id).stream().map(this::dto).toList();}
 @PutMapping("/habits/{id}")public Object update(Authentication a,@PathVariable Long id,@Valid @RequestBody CreateHabit r){PersonalHabit h=owned(a,id);h.name=r.name();h.description=r.description();h.type=r.type()==null?h.type:r.type();h.targetDate=r.targetDate();return dto(habits.save(h));}
 @DeleteMapping("/habits/{id}")public void delete(Authentication a,@PathVariable Long id){habits.delete(owned(a,id));}
 @PutMapping("/habits/{id}/checkins")public Object checkin(Authentication a,@PathVariable Long id,@Valid @RequestBody Checkin r){PersonalHabit h=owned(a,id);HabitCheckin c=checks.findByHabitIdAndCheckDate(id,r.date()).orElseGet(HabitCheckin::new);c.habit=h;c.checkDate=r.date();c.successful=r.successful();c.note=r.note();checks.save(c);return progress(h);}
 @GetMapping("/habits/{id}/progress")public Object progressEndpoint(Authentication a,@PathVariable Long id){return progress(owned(a,id));}
 private PersonalHabit owned(Authentication a,Long id){return habits.findByIdAndUserId(id,user(a).id).orElseThrow(()->new NoSuchElementException("Habit not found"));}
 private Map<String,Object> dto(PersonalHabit h){return progress(h);}
 private Map<String,Object> progress(PersonalHabit h){
  List<HabitCheckin> all=checks.findByHabitIdOrderByCheckDateAsc(h.id);Set<LocalDate> done=new HashSet<>();List<Map<String,Object>> log=new ArrayList<>();
  for(HabitCheckin c:all){if(c.successful)done.add(c.checkDate);log.add(Map.of("date",c.checkDate,"successful",c.successful,"note",c.note==null?"":c.note));}
  int current=0,longest=0,run=0;LocalDate cursor=LocalDate.now();while(done.contains(cursor)){current++;cursor=cursor.minusDays(1);}
  List<LocalDate> sorted=done.stream().sorted().toList();LocalDate prev=null;for(LocalDate d:sorted){run=prev!=null&&prev.plusDays(1).equals(d)?run+1:1;longest=Math.max(longest,run);prev=d;}
  int elapsed=(int)Math.max(0,java.time.temporal.ChronoUnit.DAYS.between(h.startDate,LocalDate.now())+1);long success=done.stream().filter(d->!d.isBefore(h.startDate)&&!d.isAfter(LocalDate.now())).count();
  Map<String,Object> out=new LinkedHashMap<>();out.put("id",h.id);out.put("name",h.name);out.put("description",h.description==null?"":h.description);out.put("type",h.type);out.put("startDate",h.startDate);out.put("targetDate",h.targetDate==null?"":h.targetDate);out.put("active",h.active);out.put("currentStreak",current);out.put("longestStreak",longest);out.put("successfulDays",success);out.put("daysTracked",elapsed);out.put("completionPercent",elapsed==0?0:Math.round(success*100.0/elapsed));out.put("checkins",log);return out;
 }
}