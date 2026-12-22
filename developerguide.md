# TutorDesk Developer Guide

## Architecture
- `src/app`: App Router pages and layouts
- `src/components`: reusable application shell and shared UI
- `src/stores`: Zustand application state
- `src/data`: synthetic seed data
- `src/types.ts`: domain types

## State and persistence
The application uses a persisted Zustand store named `tutordesk:app`. Browser storage is untrusted and the reset action restores seed data.

## Hydration
The application shell waits for Zustand rehydration before rendering role-specific navigation.

## Business rules
- Withdrawn students cannot be newly enrolled.
- Active enrolments cannot be duplicated.
- Individual classes are limited to one student.
- Group classes enforce capacity.
- Attendance replaces duplicate session records.
- Payments allocate paise to outstanding obligations.
- Exam results remain hidden unless an exam is published.

## Vercel
Run `npm run build` before deployment and import the repository into Vercel.

## Quality workflow

Use the reusable `.github/skills/tutordesk-quality-testing/SKILL.md` workflow for implementation and regression work. Run targeted Vitest coverage before Playwright, then lint, typecheck and build.

## Visual system

The global glass surfaces and light/dark semantic colors are defined in `src/app/globals.css`. The shell in `src/components/AppShell.tsx` provides role-aware navigation, searchable workspace items and persisted theme switching. Dashboard analytics are calculated from the Zustand store; avoid static sample values when adding charts.
