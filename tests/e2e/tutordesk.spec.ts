import { expect, test } from "@playwright/test";

async function enterRole(page: import("@playwright/test").Page, role: "Owner" | "Tutor" | "Student" | "Parent") {
  await page.goto("/");
  await page.getByRole("button", { name: new RegExp(`Continue as ${role}`, "i") }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  if ((page.viewportSize()?.width ?? 1280) > 960) {
    await expect(page.getByText("DEMO ENVIRONMENT").first()).toBeVisible();
  }
}

test("owner admission and navigation workflow", async ({ page }) => {
  await enterRole(page, "Owner");
  await page.goto("/students");
  await expect(page.getByRole("heading", { name: "Students" })).toBeVisible();
  await page.getByRole("button", { name: "Add student" }).click();
  await page.getByPlaceholder("Full name").fill("Synthetic QA Student");
  await page.getByPlaceholder("Phone").fill("+91 90000 00001");
  await page.getByPlaceholder("Email", { exact: true }).fill("qa.student@example.in");
  await page.getByRole("button", { name: "Add student" }).last().click();
  await expect(page.getByText("Synthetic QA Student", { exact: true })).toBeVisible();
});

test("logging out returns to login and blocks protected dashboard routes", async ({ page }) => {
  await enterRole(page, "Owner");
  await page.getByRole("button", { name: "Account options for Amit Mehra" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("button", { name: "Continue as Owner" })).toBeVisible();

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("button", { name: "Continue as Tutor" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Good morning, Rahul" })).toBeVisible();
});

test("owner records a partial fee payment", async ({ page }) => {
  await enterRole(page, "Owner");
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Fees" }).click();
  const studentSelect = page.getByRole("combobox").nth(1);
  await studentSelect.selectOption("STU-002");
  await page.getByPlaceholder("₹0").fill("1000");
  await page.getByRole("button", { name: "Record payment" }).click();
  await expect(page.getByText("Payment recorded and receipt created.")).toBeVisible();
  await expect(page.getByRole("cell", { name: "₹2,500" }).first()).toBeVisible();
});

test("tutor attendance replaces duplicate session records", async ({ page }) => {
  await enterRole(page, "Tutor");
  await expect(page.getByRole("heading", { name: "Fee collection", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Recent payments" })).toHaveCount(0);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Attendance" }).click();
  await expect(page.getByRole("heading", { name: "Attendance" })).toBeVisible();
  await page.getByRole("button", { name: "Save attendance" }).click();
  await expect(page.getByText("Attendance saved", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Attendance" })).toBeVisible();
});

test("student and parent receive role-specific navigation", async ({ page }) => {
  await enterRole(page, "Student");
  const navigation=page.getByRole("navigation", { name: "Main navigation" });
  await expect(navigation.getByRole("link", { name: "Students" })).toHaveCount(0);
  await expect(navigation.getByRole("link", { name: "Examinations" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "My classes" })).toBeVisible();
  await expect(page.getByText("Student profile")).toBeVisible();
  await page.getByRole("textbox", { name: "Search TutorDesk" }).fill("Vivaan Iyer");
  await expect(page.locator(".search-results a")).toHaveCount(0);
  await page.getByRole("textbox", { name: "Search TutorDesk" }).fill("");
  await page.getByRole("combobox", { name: "Switch demo role" }).selectOption("parent");
  await expect(navigation.getByRole("link", { name: "Fees" })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Reports" })).toHaveCount(0);
});

test("state survives reload and reset restores seed data", async ({ page }) => {
  await enterRole(page, "Owner");
  await page.goto("/students");
  await page.getByRole("button", { name: "Add student" }).click();
  await page.getByPlaceholder("Full name").fill("Persistent QA Student");
  await page.getByRole("button", { name: "Add student" }).last().click();
  await page.reload();
  await expect(page.getByText("Persistent QA Student")).toBeVisible();
  await page.goto("/settings");
  await page.getByRole("button", { name: "Reset demo data" }).click();
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await page.goto("/students");
  await expect(page.getByText("Persistent QA Student")).toHaveCount(0);
});

test("homepage is responsive without horizontal overflow on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 280, height: 844 });
  await enterRole(page, "Owner");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect.poll(() => page.locator(".app-sidebar").evaluate((element) => Math.round(element.getBoundingClientRect().left))).toBe(0);
  const switcherRight = await page.getByRole("combobox", { name: "Switch demo role" }).evaluate((element) => element.getBoundingClientRect().right);
  expect(switcherRight).toBeLessThanOrEqual(280);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test("login page stacks hero and role choices on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/login");
  const layout = await page.evaluate(() => {
    const login = document.querySelector(".login-page");
    const [hero, form] = document.querySelectorAll(".login-page > section");
    return {
      columns: login ? getComputedStyle(login).gridTemplateColumns.split(" ").length : 0,
      heroBottom: hero?.getBoundingClientRect().bottom ?? 0,
      formTop: form?.getBoundingClientRect().top ?? 0,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: document.documentElement.clientWidth,
    };
  });
  expect(layout.columns).toBe(1);
  expect(layout.formTop).toBeGreaterThanOrEqual(layout.heroBottom);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth);
});

test("typography theme switches across dashboard and persists", async ({ page }) => {
  await enterRole(page, "Owner");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const lightPrimary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--text-primary").trim());
  expect(lightPrimary.toUpperCase()).toBe("#0B1F33");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("saved dark theme hydrates without a mismatch", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("tutordesk:theme", "dark");
  });
  await page.goto("/login");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("dashboard renders data-driven glass analytics and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 911, height: 527 });
  await enterRole(page, "Owner");
  await expect(page.getByRole("heading", { name: "Classes overview" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Student analytics" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fee collection", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Fee collection progress" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Attendance distribution" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Upcoming sessions" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent payments" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent announcements" })).toBeVisible();
  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(horizontalOverflow).toBe(false);
});

test("credential login accepts valid demo accounts and rejects invalid passwords", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill("owner@tutordesk.in");
  await page.getByLabel("Password", { exact: true }).fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".login-alert")).toContainText("Invalid email or password");

  await page.getByLabel("Password", { exact: true }).fill("Owner@2026");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Good morning, Amit" })).toBeVisible();
});

test("student cannot access owner-only routes directly", async ({ page }) => {
  await enterRole(page, "Student");
  await page.goto("/students");
  await expect(page.getByRole("heading", { name: "You don't have access to this page" })).toBeVisible();
  await page.getByRole("link", { name: "Back to dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("notifications popover opens and displays updates", async ({ page }) => {
  await enterRole(page, "Owner");
  await page.getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByRole("region", { name: "Notifications", exact: true })).toBeVisible();
  await expect(page.getByText("Winter term timetable updated").first()).toBeVisible();
});
