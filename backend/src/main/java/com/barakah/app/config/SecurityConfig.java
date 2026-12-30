package com.barakah.app.config;

import com.barakah.app.auth.*;
import com.barakah.app.security.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;

import java.util.List;

@Configuration
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain chain(HttpSecurity http, JwtFilter jwtFilter, GoogleSuccess googleSuccess, @Value("${app.frontend-url}") String frontend) throws Exception {
        http.csrf(c -> c.disable()).cors(c -> c.configurationSource(r -> {
                    var x = new CorsConfiguration();
                    x.setAllowedOrigins(List.of(  "http://localhost:5173",
                            "https://streakora.aamirakhtaramu.workers.dev"));
//                    x.setAllowedOrigins(List.of(frontend));
                    x.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                    x.setAllowedHeaders(List.of("*"));
                    x.setAllowCredentials(true);
                    return x;
                }))
                .headers(h -> h.frameOptions(f -> f.sameOrigin()))
                .authorizeHttpRequests(a -> a.requestMatchers("/api/auth/**", "/oauth2/**", "/login/**", "/h2-console/**").permitAll().anyRequest().authenticated())
                .oauth2Login(o -> o.successHandler(googleSuccess))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}