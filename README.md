# Barakah — React + Spring Boot full-stack starter

## Prerequisites
- Java 17+
- Maven 3.9+
- Node.js 20+ and npm

## Run backend
```bash
cd backend
mvn spring-boot:run
```
API starts at http://localhost:8080. The H2 file database is stored in `backend/data/`.

## Run frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Google login
Email/password login works immediately. To enable Google:
1. Create OAuth 2.0 Web Client credentials in Google Cloud Console.
2. Add `http://localhost:8080/login/oauth2/code/google` as an authorised redirect URI.
3. Set environment variables before starting Spring Boot:
   - `GOOGLE_CLIENT_ID=...`
   - `GOOGLE_CLIENT_SECRET=...`
   - `FRONTEND_URL=http://localhost:5173`
4. Google users are created automatically and redirected to the React app with a short-lived JWT. For production, replace the URL-token handoff with a secure HttpOnly cookie or one-time exchange code.

## Features
- Group daily check-in: prayer 0–5; Quran/exercise/reading 5 points each; max 20.
- Group monthly/yearly leaderboard. Personal habits do not affect ranking.
- Personal custom habits: BUILD or QUIT.
- Personal daily success/missed check-ins.
- Current streak, longest streak and completion percentage.
- Per-user ownership checks for personal habit APIs and group entries.

## Important streak rule
A streak is the number of consecutive successful calendar days ending today. If today has not yet been checked in, the current streak shows zero; this is deliberately strict. Marking a day as missed resets the current streak. A missed day can be corrected by updating that date's check-in. The app currently counts elapsed days since the habit start date in its completion percentage.

## Before public production deployment
This is a runnable starter, not a hardened production system. Change the JWT secret, use PostgreSQL, enforce HTTPS, add email verification/password reset, account deletion, rate limiting, admin/member moderation, tests, backups and a secure Google OAuth token exchange. H2 is suitable for local development only. For family/group privacy, add group membership/invitation controls before using with a broader public audience. The current leaderboard endpoint returns totals through today for the current month/year.
