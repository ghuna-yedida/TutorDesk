# TutorDesk Implementation Tracker

## Project overview
TutorDesk is a frontend-only tuition centre management SaaS demonstration built with Next.js, React, TypeScript and localStorage persistence.

## Architecture summary
- Next.js App Router with a role-aware application shell
- Zustand persisted store
- Feature-oriented routes
- Synthetic seed data
- Central browser persistence under the `tutordesk:app` namespace

## Current status
**Overall: In Progress**

| Area | Status |
|---|---|
| Foundation and seed data | Completed |
| Role-aware shell | Completed |
| Owner dashboard | Completed |
| Students | Completed |
| Guardians | Completed |
| Tutors | Completed |
| Classes | Completed |
| Timetable | Completed |
| Attendance | Completed |
| Fees and payments | Completed |
| Homework | Completed |
| Examinations | Completed |
| Announcements | Completed |
| Reports | Completed |
| Settings and reset | Completed |
| Premium glass design system | Completed |
| Documentation | Completed |
| Full regression tests | Completed |

## Feature checklist
- [x] Demo role login
- [x] Owner dashboard and charts
- [x] Student listing and student creation
- [x] Guardian listing
- [x] Tutor listing
- [x] Class cards
- [x] Weekly timetable
- [x] Attendance entry
- [x] Fee obligations and payment recording
- [x] Homework publication and simulated student submission
- [x] Examination results
- [x] Announcements
- [x] CSV report export
- [x] Confirmed demo reset
- [x] Responsive glass application shell and searchable header
- [x] Data-derived owner dashboard analytics

## Known limitations
- Demonstration role switching is not authentication.
- Payment actions are simulated and do not collect real money.
- Local file uploads are not implemented.
- Data is isolated to the current browser.

## Technical debt
- Expand mark-entry and receipt detail flows.
- Add deeper edit/drawer flows for guardians and tutors.

## Next tasks
1. Maintain visual and functional regression coverage as features expand.

## Testing implementation
- Vitest unit and integration coverage is configured.
- React Testing Library and jsdom are available.
- Playwright Chromium, Firefox and WebKit projects are configured.
- Reusable TutorDesk QA guidance is under `.github/skills/tutordesk-quality-testing/`.
- Centralized light/dark typography tokens and persisted theme switching are implemented.
- Premium glass surfaces, ambient navy background and Geist Sans have been applied across the application shell and feature cards.
- Owner dashboard cards and visualizations derive from classes, enrolments, payments, attendance, students and examination results.
