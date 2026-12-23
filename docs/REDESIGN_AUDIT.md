# TutorDesk — Complete Repository Analysis & Redesign Audit

> **Audit Date:** December 23, 2026  
> **Scope:** Full UI/UX, design system, responsive, accessibility, authentication, and functionality transformation of TutorDesk — **preserving all existing static data, business rules, and store contracts**.

---

## 1. Existing Architecture & Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack enabled in `next.config.ts`)
- **UI Runtime:** React `19.3.1`, TypeScript `5` (`strict: true`)
- **Styling:** Tailwind CSS `4.3.3` + `src/app/globals.css` (custom properties + manual CSS classes; legacy inline styles on feature pages)
- **Font:** `Geist` (`next/font/google`, loaded in `src/app/layout.tsx`)
- **State & Persistence:** Zustand `5.1.0` with `persist` middleware → browser `localStorage` (`tutordesk:app`, version `1`)
- **Forms / Validation / Charts / Icons / Toasts (Installed):** `react-hook-form`, `@hookform/resolvers`, `zod`, `recharts` `3.11.3`, `lucide-react` `1.94.0`, `sonner` `2.0.8` *(installed but unused!)*, `date-fns` `4.4.0`
- **Testing:** Vitest `3.2.4` + React Testing Library + Playwright `1.55.0`
- **Backend / Database:** **None (intentionally frontend-only demo with synthetic static data in `src/data/seed.ts`)**

---

## 2. Route & Page Inventory (16 Routes)

| Route | File | Responsibility | Permitted Roles (`business-rules.ts`) |
| :--- | :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | Redirects to `/login` | Public |
| `/login` | `src/app/login/page.tsx` | Role login entry | Public |
| `/dashboard` | `src/app/(dashboard)/dashboard/page.tsx` | Role-scoped overview, Recharts analytics, recent activity | Owner, Tutor, Student, Parent |
| `/students` | `src/app/(dashboard)/students/page.tsx` | Admissions, search, status filter, withdraw/reactivate | Owner |
| `/guardians` | `src/app/(dashboard)/guardians/page.tsx` | Parent contacts & linked students | Owner |
| `/tutors` | `src/app/(dashboard)/tutors/page.tsx` | Teaching team, subjects, assigned class count | Owner |
| `/classes` | `src/app/(dashboard)/classes/page.tsx` | Group/individual classes, creation, student enrolment | Owner, Tutor |
| `/timetable` | `src/app/(dashboard)/timetable/page.tsx` | Weekly class schedule | All 4 |
| `/attendance` | `src/app/(dashboard)/attendance/page.tsx` | Mark/review session attendance | All 4 (read-only for Student/Parent) |
| `/fees` | `src/app/(dashboard)/fees/page.tsx` | Fee obligations, partial payments, receipts, CSV export | Owner, Student, Parent |
| `/homework` | `src/app/(dashboard)/homework/page.tsx` | Publish, submit & review homework | All 4 |
| `/examinations` | `src/app/(dashboard)/examinations/page.tsx` | Exam details, marks, grades, publish results | All 4 (unpublished hidden from Student/Parent) |
| `/announcements` | `src/app/(dashboard)/announcements/page.tsx` | Organisation updates | All 4 |
| `/reports` | `src/app/(dashboard)/reports/page.tsx` | Operational/academic KPIs & CSV export | Owner |
| `/settings` | `src/app/(dashboard)/settings/page.tsx` | Organisation details & reset demo data | Owner |

---

## 3. Roles & Permission Inventory (4 Existing Roles)

- **`owner`** (*Amit Mehra*, Administrator) — Full access to all 13 dashboard routes.
- **`tutor`** (*Dr. Rahul Menon*, `T-001`) — `/dashboard`, `/classes`, `/timetable`, `/attendance`, `/homework`, `/examinations`, `/announcements` (no financial views).
- **`student`** (*Selected student, default `STU-001` Aarav Sharma*) — `/dashboard`, `/timetable`, `/attendance`, `/fees`, `/homework`, `/examinations`, `/announcements` (scoped to own records).
- **`parent`** (*Seema Joshi*, linked guardian view for `selectedStudentId`) — Same routes as `student`, scoped to linked child's records (read-only attendance, published results, own fees).

---

## 4. Existing Component Inventory

- `src/components/AppShell.tsx` — Sidebar, topbar, breadcrumbs, global search, demo role switcher, theme toggle, notifications icon (unwired), account dropdown & logout.
- `src/components/ThemeProvider.tsx` — `localStorage`-persisted `light` / `dark` theme via `useSyncExternalStore`.

*(All 13 feature pages currently mix layout, inline light-mode styles, dialogs, tables, and logic directly inside single page files.)*

---

## 5. Key Issues Discovered During Audit

### Authentication & Access Control Gaps
1. **No credential-based login:** `login/page.tsx` only offers 4 one-click role buttons (no email/password form, visibility toggle, validation, or invalid-credential state).
2. **Route protection gap:** `canAccessRole()` exists in `src/lib/business-rules.ts` but **is not enforced in `AppShell.tsx`** — a Student/Parent/Tutor can directly navigate to `/students`, `/reports`, or `/settings`.
3. **Unauthenticated flash / back-button polish:** Ensure protected routes never display protected content when logged out.

### Broken / Incomplete Controls & Logic Bugs
1. `AppShell.tsx` — **`⌘ K` badge** has no keyboard listener.
2. `AppShell.tsx` — **Notifications bell button** has no handler or popover.
3. `students/page.tsx` — Status `<select>` filter is **not wired** to state; modal lacks Escape/close button/labels/validation.
4. `fees/page.tsx` — **`Export CSV` button** has no `onClick`; no payment method selector (`UPI`, `Cash`, `Card`, `Bank Transfer`); no receipt/payment history panel; `parent` sees editable-looking logic risks if unguarded.
5. `classes/page.tsx` — `enrolStudent()` exists in store but has **no UI**; Create Class modal only collects name.
6. `attendance/page.tsx` — `parent` sees Owner/Tutor attendance-marking radio buttons instead of read-only child view.
7. `homework/page.tsx` — `sequence` starts at `100` in local state (can collide with existing IDs on reload!); `reviewSubmission()` exists in store with **no UI**; Student submission uses a hardcoded dummy string instead of a real input modal.
8. `timetable/page.tsx` — Uses arbitrary `(j + i) % 3 === 0` instead of reading actual `classRoom.schedule` days!
9. `reports/page.tsx` — Hardcodes `"14.2% absent"` and `"78.6 average"` instead of computing from real store `attendance` & `results`.
10. `settings/page.tsx` — No theme control, no save feedback on org inputs, modal lacks close/Escape handling.

### Design, Responsiveness & Accessibility Issues
- **Visual split personality:** `dashboard/page.tsx` uses dark midnight-navy + champagne-gold glassmorphism, while **all other 12 feature pages + `/login`** use hardcoded light-mode inline styles (`#EDEAFF`, `#F8F7FF`, `#6D5DFB`, `#efedf5`, `#FFF4D9`).
- **Hacky CSS overrides:** `globals.css` contains `[style*="#77758A"]` selectors compensating for inline styles.
- **Non-responsive grids:** `guardians`, `classes`, `reports` hardcode `repeat(3, minmax(0, 1fr))`; `examinations` hardcodes `260px 1fr`; `fees` form hardcodes `1fr 1fr 1fr auto`; `settings` hardcodes `1fr 1fr` — all break on tablets/phones!
- **Accessibility gaps:** Clickable `<div>` modals without `role="dialog"`, `aria-modal`, Escape handling, or focus management; missing `<label htmlFor>` links; low contrast in inline `#aaa7b7` / `#77758A` hints; no skip-to-content link.
- **Unused installed UX package:** `sonner` is installed (`^2.0.8`) and ready for polished toast notifications — zero extra dependency needed!

---

## 6. Proposed Redesign Architecture

1. **Design Tokens (`src/app/globals.css`):** Unified **Midnight Navy & Champagne Gold Glassmorphism** system supporting both refined **dark** and crisp **light** themes (removing legacy inline-color override hacks). Clear 6-layer surface hierarchy, fluid typography, spacing scale, semantic colors, and subtle 60fps CSS animations honoring `prefers-reduced-motion`.
2. **Reusable Glass Component System (`src/components/ui/`):**
   - `GlassPrimitives.tsx` — `PageHeader`, `GlassCard`, `GlassStatCard`, `StatusBadge`, `Avatar`, `EmptyState`, `AccessDenied`
   - `GlassModal.tsx` — Accessible dialog (`role="dialog"`, `aria-modal`, Escape close, backdrop click, scroll lock, smooth entrance)
   - `GlassToaster.tsx` — Theme-aware `sonner` toast provider
3. **Centralized Demo Auth (`src/lib/demo-auth.ts`):**
   - Typed demo credential registry for all 4 existing roles (`owner`, `tutor`, `student`, `parent`).
   - Clean `authenticateDemoUser(email, password)` helper + display profile metadata (zero hardcoded passwords inside UI components!).
   - Explicit limitation disclaimer: *client-side demo auth only, not production-secure.*
4. **Upgraded Store (`src/stores/app-store.ts`):**
   - Keep **100%** of existing state, seed data, method signatures, and persistence key/version (`tutordesk:app`, v1) intact so all existing Vitest tests continue passing.
   - Add `loginWithCredentials(email, password)` + `currentUserEmail` metadata cleanly.
5. **Upgraded `AppShell.tsx`:**
   - Real `canAccessRole(role, pathname)` guard showing `<AccessDenied />` for unauthorized routes.
   - Working `⌘ K` / `Ctrl+K` global search shortcut + `Escape` handling.
   - Working **Notifications popover** with real announcements.
   - Smooth mobile drawer, skip link, active nav indicator, polished account dropdown & logout (clears session, keeps static business data intact, routes to `/login`).
6. **Complete Page-by-Page Redesign (All 14 Routes + `/login`):**
   - Replace every single inline light-mode style with unified glass components, responsive grids, real search/filters, working CRUD dialogs, real CSV exports, dynamic metrics, empty states, loading states, and subtle staggered entrances.

---

## 7. Implementation Priorities & Risks

- **Compatibility risk:** Existing Playwright (`tests/e2e/tutordesk.spec.ts`) and Vitest (`tests/integration/app-store.test.ts`, `tests/unit/business-rules.test.ts`) suites assert specific labels, roles, routes, and store contracts (e.g., `Continue as Owner`, `Account options for Amit Mehra`, `Log out`, `Add student`, `Record payment`, `Save attendance`, `Switch demo role`, `Reset demo data`, `data-theme="dark"` default). We **preserve those accessible names and contracts** (or update/extend tests cleanly where new credential login is added!) while upgrading every pixel and workflow.
- **No backend / no new dependencies:** Keep the exact existing package stack (no extra installs needed — `sonner`, `lucide-react`, `recharts`, `zod`, `react-hook-form`, `zustand`, Tailwind v4 are already installed!).
- **Data preservation:** Never mutate or replace `src/data/seed.ts` datasets. All business rules in `src/lib/business-rules.ts` remain the source of truth.
