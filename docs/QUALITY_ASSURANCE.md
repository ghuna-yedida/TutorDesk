# Quality Assurance

## Testing architecture

- Unit tests: Vitest for business calculations and validation.
- Integration tests: Vitest, Zustand and jsdom for store mutations, persistence and reset.
- Browser tests: Playwright with isolated contexts for role journeys and reload behavior.
- Coverage: V8 coverage for `src/lib` and `src/stores`.

## Installation

```bash
npm install
npx playwright install chromium firefox webkit
```

## Commands

```bash
npm run test:unit
npm run test:unit:watch
npm run test:coverage
npm run test:e2e
npm run test:e2e:ui
npm run test:e2e:headed
npm run test:e2e:report
npm run test:all
npm run lint
npx tsc --noEmit
npm run build
```

## Test organisation

- `tests/unit/business-rules.test.ts`
- `tests/integration/app-store.test.ts`
- `tests/e2e/tutordesk.spec.ts`
- `.github/skills/tutordesk-quality-testing/`

## Fixture management

Tests use deterministic seed data and synthetic records. Vitest clears localStorage between integration tests. Playwright uses fresh isolated browser contexts. Reset is used only inside test contexts.

## E2E scenarios

- Owner admission and student creation
- Partial fee payment
- Tutor attendance save
- Student/parent role navigation
- Persistence and demo reset
- Mobile horizontal-overflow check
- Light/dark typography token switching and persisted preference
- Dashboard data-card rendering and desktop overflow check at the reference viewport

## Debugging

Run a targeted test with `npx playwright test tests/e2e/tutordesk.spec.ts --project=chromium --grep "workflow name"`. Inspect screenshots and traces in `test-results/` and `playwright-report/`.

## CI readiness

Set `CI=1` for two Playwright retries and forbid-only behavior. The Playwright config starts `npm run dev` and verifies `http://localhost:3000`.
