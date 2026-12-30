package com.barakah.app.security;

import com.barakah.app.auth.*;
import jakarta.servlet.http.*;

import java.io.IOException;

import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class GoogleSuccess implements AuthenticationSuccessHandler {
    private final UserRepository users;
    private final JwtService jwt;
    private final PasswordEncoder encoder;
    private final String frontend;

    public GoogleSuccess(UserRepository users, JwtService jwt, PasswordEncoder encoder, @Value("${app.frontend-url}") String frontend) {
        this.users = users;
        this.jwt = jwt;
        this.encoder = encoder;
        this.frontend = frontend;
    }

    public void onAuthenticationSuccess(HttpServletRequest req, HttpServletResponse res, Authentication auth) throws IOException {
        OAuth2User p = (OAuth2User) auth.getPrincipal();
        String email = p.getAttribute("email");
        String name = p.getAttribute("name");
        AppUser u = users.findByEmailIgnoreCase(email).orElseGet(() -> users.save(new AppUser(email, name == null ? email : name, encoder.encode(java.util.UUID.randomUUID().toString()))));
        res.sendRedirect(frontend + "/oauth-success?token=" + jwt.generate(u));
    }
}