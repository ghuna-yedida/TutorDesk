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
