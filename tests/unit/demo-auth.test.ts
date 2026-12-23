import { describe, expect, it } from "vitest";
import { authenticateDemoUser, DEMO_ACCOUNTS } from "@/lib/demo-auth";

describe("centralized demo authentication", () => {
  it("authenticates every existing role with valid credentials", () => {
    for (const account of DEMO_ACCOUNTS) {
      const result = authenticateDemoUser(account.email, account.password);
      expect(result.error).toBeNull();
      expect(result.account?.role).toBe(account.role);
    }
  });

  it("rejects empty or invalid credentials cleanly", () => {
    expect(authenticateDemoUser("", "Owner@2026").error).toContain("email");
    expect(authenticateDemoUser("owner@tutordesk.in", "").error).toContain("password");
    expect(authenticateDemoUser("owner@tutordesk.in", "wrong").account).toBeNull();
    expect(authenticateDemoUser("unknown@tutordesk.in", "Owner@2026").account).toBeNull();
  });

  it("matches emails case-insensitively and trims whitespace", () => {
    const result = authenticateDemoUser("  OWNER@TUTORDESK.IN  ", "Owner@2026");
    expect(result.account?.role).toBe("owner");
  });
});
