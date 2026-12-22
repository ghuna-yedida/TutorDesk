# Test Data Management

- Use synthetic seed-like records only.
- Clear localStorage between integration tests.
- Let Playwright create a fresh browser context per test.
- Reset demo state only inside isolated test contexts.
- Use unique names and IDs for records created by tests.
- Do not depend on test execution order.
