# TutorDesk — Demo Credentials & Authentication Limitations

> [!IMPORTANT]
> **Frontend-Only Demo Notice:** TutorDesk runs entirely in the browser using static seed data and `localStorage` persistence. The credentials below are **synthetic demonstration accounts** — **NOT** production authentication. Do not deploy client-side credential checks for real user data.

## Demo Accounts (All 4 Roles)

| Role | Display Name | Email | Password | Landing Route | Scope |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Owner / Admin** | Amit Mehra | `owner@tutordesk.in` | `Owner@2026` | `/dashboard` | All 13 workspace routes & org operations |
| **Tutor** | Dr. Rahul Menon (`T-001`) | `rahul@tutordesk.in` | `Tutor@2026` | `/dashboard` | Classes, timetable, attendance, homework, exams, announcements (no fees/reports/settings) |
| **Student** | Aarav Sharma (`STU-001`) | `student@tutordesk.in` | `Student@2026` | `/dashboard` | Own timetable, attendance, fees, homework, published exam results, announcements |
| **Parent** | Seema Joshi (Linked guardian view) | `parent@tutordesk.in` | `Parent@2026` | `/dashboard` | Linked child's timetable, attendance (read-only), fees, homework, published results, announcements |

## Centralized Module

All credentials and role-profile mappings live in **one module**: [`src/lib/demo-auth.ts`](../src/lib/demo-auth.ts). Individual UI pages never hardcode passwords or perform ad-hoc credential checks.

## Session & Logout Behavior

- Authenticated state persists in browser `localStorage` under `tutordesk:app` (so refreshing keeps you signed in).
- Logging out clears `isAuthenticated` (without destroying your static/demo business data), closes role menus, and redirects to `/login`.
- Protected routes check **both** authentication (`isAuthenticated`) and role permission (`canAccessRole(role, pathname)`).
- A **Demo Role** quick switcher remains available inside the sidebar for fast walkthroughs during portfolio reviews.

## Security Limitations (Compared to Production)

1. Passwords and validation live in client-side JavaScript (anyone inspecting DevTools can read them).
2. No cryptographic session signing, `HttpOnly` cookies, CSRF protection, server-side rate limiting, or password hashing (`Argon2id`) are active in this demo build.
3. No real multi-user synchronization across devices exists — edits stay local to the current browser.
