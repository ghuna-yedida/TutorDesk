# TutorDesk Testing Strategy

Use the smallest test that proves the behavior:

1. Pure function unit tests.
2. Zustand/store integration tests.
3. Component tests for focused UI state.
4. Playwright end-to-end journeys.

Quality gates are `npm run lint`, `npx tsc --noEmit`, unit tests, relevant E2E tests and `npm run build`.
