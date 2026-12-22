---
name: tutordesk-quality-testing
description: Reusable quality engineering workflow for TutorDesk. Use when implementing, validating, debugging or regression-testing business logic, React components, Zustand state, browser persistence, role-based workflows and end-to-end application journeys.
---

# TutorDesk Quality Testing

Use this skill for TutorDesk implementation, debugging, validation, regression and release work.

## Workflow

1. Inspect changed code and identify impacted domain rules, state, routes and roles.
2. Run `npm run test:unit` for narrow helper/store coverage, then add or update tests before fixing implementation.
3. Use Vitest and React Testing Library for pure logic and component behavior.
4. Use Zustand integration tests for mutations, persistence, reset, malformed storage and cross-module effects.
5. Use Playwright for real browser journeys, isolated contexts, role switching and reload behavior.
6. Diagnose failures by assertion, browser console, network, persisted state and seed data.
7. Fix the root cause; never delete, skip or weaken failing assertions.
8. Run targeted tests, dependent suites, lint, typecheck/build and relevant E2E projects.
9. Update implementation.md and docs/QUALITY_ASSURANCE.md with real results and remaining defects.

## Test Selection

- Pure calculation or validation: unit test `src/lib/business-rules.ts`.
- Store mutation or dependent state: Zustand integration test.
- localStorage, rehydration or reset: integration test.
- Component interaction: React Testing Library.
- Complete role journey or browser persistence: Playwright.
- Responsive behavior: Playwright viewport assertion plus visual review.

## Unit and Integration Rules

- Use synthetic, deterministic fixtures.
- Cover valid, invalid, boundary and exceptional inputs.
- Assert business outcomes, allocations, statuses and relationships.
- Keep tests independent and reset Zustand/localStorage in setup.
- Parse malformed storage safely and preserve future-version fallback behavior.

## Playwright Rules

- Use accessible locators: role, label, placeholder and test ID only where necessary.
- Never rely on arbitrary sleeps or CSS-only selectors.
- Do not share mutable state between tests.
- Use one browser context per test.
- Never run reset against a normal profile.
- Core workflows must use real app behavior; mocks are only for isolated external dependencies.

## Failure Handling

Identify the failing assertion, reproduce narrowly, inspect the console/network/state, apply a root-cause fix, add/update regression coverage and rerun affected and dependent suites.

## Reporting

Record commands, pass/fail/skip counts, coverage, environment limitations and known defects. Never claim unexecuted browser coverage.

## References

- [Testing strategy](references/testing-strategy.md)
- [Business workflows](references/business-workflows.md)
- [Test data management](references/test-data-management.md)
- [Test report template](templates/test-report-template.md)
