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
| Documentation | In Progress |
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

## Known limitations
- Demonstration role switching is not authentication.
- Payment actions are simulated and do not collect real money.
- Local file uploads are not implemented.
- Data is isolated to the current browser.

## Technical debt
- Expand mark-entry and receipt detail flows.
- Add deeper edit/drawer flows for guardians and tutors.
- Add automated end-to-end tests.

## Next tasks
1. Run lint and production build.
2. Complete remaining documentation.
3. Perform browser smoke testing.

## Premium redesign assessment

### Route audit
The application has all requested core routes: `/dashboard`, `/students`, `/guardians`, `/tutors`, `/classes`, `/timetable`, `/attendance`, `/fees`, `/homework`, `/examinations`, `/announcements`, `/reports`, and `/settings`, plus `/login`. The existing App Router and role-aware shell preserve these workflows.

### Pre-redesign findings
- Business logic is concentrated in the Zustand store and is seed-backed with browser persistence.
- Existing workflows for admission, enrolment, attendance, fee allocation, homework, and exam publication are functional and must be retained.
- The original shell, cards, tables, dialogs, and dashboard used repeated inline styling and hardcoded light-theme colours.
- The sidebar and header were not responsive or collapsible and did not provide a coherent theme architecture.
- Several modules used placeholder-looking tables or cards without a consistent empty, loading, or confirmation pattern.
- Charts used hardcoded sample values and light-only chart colours.
- Theme persistence did not exist, and the login experience did not expose theme controls.
- Destructive student withdrawal lacked confirmation.

### Redesign changes
- Added semantic CSS token sets for light and dark themes, including surfaces, text, borders, status, chart, focus, radius, shadow and transition tokens.
- Added a flash-free initial theme script, localStorage persistence, system preference fallback, login theme control, and application header theme toggle.
- Replaced the application shell with grouped role-aware navigation, desktop collapse, mobile navigation, breadcrumbs, global page search, notifications, role switching, profile context and demo indicators.
- Rebuilt the owner, tutor, student and parent dashboards around state-derived metrics, charts and activity surfaces.
- Redesigned student management with summaries, filtering, responsive rows, form validation, empty states and confirmation for withdrawal.
- Migrated shared classes, fields, badges, tables, dialogs and notification surfaces onto semantic tokens.
- Preserved all existing Zustand entity models and business actions.

### Remaining work
- Deep profile/drawer views for students, guardians and tutors can be expanded beyond the current list/detail surface.
- Examination mark entry remains an implementation opportunity rather than a visual-only gap.
- Automated end-to-end coverage is still recommended.

## Verification
- [x] ESLint passes.
- [x] TypeScript `--noEmit` passes.
- [x] Production build passes.
- [x] Core application routes return HTTP 200 through the live Next.js server.
- [x] Login role navigation opens the application shell.
- [x] Owner dashboard renders seed-backed metrics and charts.
- [x] Theme toggle changes the active theme.
- [x] Theme preference persists after dashboard reload.
- [x] Dashboard Add student button opens a working add-student dialog.
- [x] Added students are persisted in the Zustand store and update dashboard totals.
- [x] Profile menu provides account settings and logout actions.
- [x] Logout clears the active role/selected-student session context and returns to the role login screen.
- [x] Shared typography and text contrast use consistent Geist, line-height and semantic colour tokens.

## Official brand identity
- The approved visual identity is midnight/royal/deep navy with champagne gold and refined neutral surfaces.
- Violets and previous purple brand accents were removed from shared tokens and navigation/chart styling.
- Light theme uses Pearl/white surfaces, navy text and navy primary actions; champagne gold is reserved for premium highlights and CTAs.
- Dark theme uses deep navy backgrounds, elevated navy surfaces, soft-gold primary accents and champagne gold interactive highlights.
- Geist is the application typeface, with Geist Mono available for compact technical content.
