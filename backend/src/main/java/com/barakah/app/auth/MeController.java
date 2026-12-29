package com.barakah.app.auth;
import org.springframework.web.bind.annotation.*;import org.springframework.security.core.Authentication;
@RestController @RequestMapping("/api/me")
public class MeController{
 private final UserRepository users;public MeController(UserRepository users){this.users=users;}
 @GetMapping public Object me(Authentication a){AppUser u=users.findByEmailIgnoreCase(a.getName()).orElseThrow();return java.util.Map.of("id",u.id,"name",u.name,"email",u.email,"role",u.role);}
}