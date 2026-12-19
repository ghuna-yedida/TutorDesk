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

## Design system
- Theme semantics are centralized in `src/app/globals.css`.
- Use `var(--background)`, `var(--surface)`, `var(--text-primary)`, `var(--text-secondary)`, `var(--border)`, status, chart, shadow and radius tokens instead of theme-specific hex values.
- Theme choice is persisted as `tutordesk-theme`; supported values are `light` and `dark`.
- The initial theme script in `src/app/layout.tsx` prevents a light/dark flash and follows system preference when no saved preference exists.
- Use existing `.card`, `.btn-primary`, `.btn-secondary`, `.field`, `.badge`, `.table-wrap`, `.table`, `.page-heading`, `.metric-grid` and `.content-grid` patterns.
- Navy is the dominant brand surface and text colour. Use `--gold` or `--gold-soft` only for selected, premium or highlighted states.
- Use `.btn-primary` for standard navy actions and `.btn-premium` for selective champagne-gold CTAs.
- Interactive dashboard and route pages use normal Next.js client navigation; Cache Components is disabled in `next.config.ts` for reliable Zustand client workflows.
- Use shared heading, paragraph and semantic text tokens for consistent typography and avoid inline text/background combinations.
- Keep new components responsive and use semantic status text in addition to status colours.
