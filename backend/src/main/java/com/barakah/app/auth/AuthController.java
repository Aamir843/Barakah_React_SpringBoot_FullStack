package com.barakah.app.auth;
import com.barakah.app.security.JwtService;
import jakarta.validation.Valid;import jakarta.validation.constraints.*;
import org.springframework.http.*;import org.springframework.security.crypto.password.PasswordEncoder;import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/auth")
public class AuthController{
 public record Register(@Email @NotBlank String email,@NotBlank @Size(min=2,max=80) String name,@NotBlank @Size(min=8,max=100) String password){}
 public record Login(@Email @NotBlank String email,@NotBlank String password){}
 public record AuthResponse(String token,Long id,String name,String email){}
 private final UserRepository users;private final PasswordEncoder encoder;private final JwtService jwt;
 public AuthController(UserRepository u,PasswordEncoder e,JwtService j){users=u;encoder=e;jwt=j;}
 @PostMapping("/register") public ResponseEntity<?> register(@Valid @RequestBody Register r){
  if(users.findByEmailIgnoreCase(r.email()).isPresent())return ResponseEntity.status(409).body(java.util.Map.of("error","Email already registered"));
  AppUser u=users.save(new AppUser(r.email().toLowerCase(),r.name(),encoder.encode(r.password())));return ResponseEntity.ok(response(u));
 }
 @PostMapping("/login") public ResponseEntity<?> login(@Valid @RequestBody Login r){
  AppUser u=users.findByEmailIgnoreCase(r.email()).orElse(null);
  if(u==null||!encoder.matches(r.password(),u.passwordHash))return ResponseEntity.status(401).body(java.util.Map.of("error","Invalid email or password"));
  return ResponseEntity.ok(response(u));
 }
 private AuthResponse response(AppUser u){return new AuthResponse(jwt.generate(u),u.id,u.name,u.email);}
}