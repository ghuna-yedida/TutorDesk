import type { Role } from "@/types";

export interface DemoAccount {
  role: Role;
  name: string;
  roleLabel: string;
  title: string;
  subtitle: string;
  initials: string;
  email: string;
  password: string;
  homeRoute: string;
  linkedStudentId?: string;
}

/**
 * Centralized frontend-only demonstration accounts.
 * SECURITY NOTICE: These credentials exist strictly for local demo exploration
 * and are NOT production-grade authentication.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "owner",
    name: "Amit Mehra",
    roleLabel: "Administrator",
    title: "Continue as Owner",
    subtitle: "Full organisation access",
    initials: "AM",
    email: "owner@tutordesk.in",
    password: "Owner@2026",
    homeRoute: "/dashboard",
  },
  {
    role: "tutor",
    name: "Dr. Rahul Menon",
    roleLabel: "Tutor",
    title: "Continue as Tutor",
    subtitle: "Classes, attendance and homework",
    initials: "RM",
    email: "rahul@tutordesk.in",
    password: "Tutor@2026",
    homeRoute: "/dashboard",
  },
  {
    role: "student",
    name: "Aarav Sharma",
    roleLabel: "Student",
    title: "Continue as Student",
    subtitle: "Learning and academic progress",
    initials: "AS",
    email: "student@tutordesk.in",
    password: "Student@2026",
    homeRoute: "/dashboard",
    linkedStudentId: "STU-001",
  },
  {
    role: "parent",
    name: "Seema Joshi",
    roleLabel: "Parent",
    title: "Continue as Parent",
    subtitle: "Your child's complete journey",
    initials: "SJ",
    email: "parent@tutordesk.in",
    password: "Parent@2026",
    homeRoute: "/dashboard",
    linkedStudentId: "STU-001",
  },
];

export function getDemoAccountByRole(role: Role): DemoAccount {
  return DEMO_ACCOUNTS.find((account) => account.role === role) ?? DEMO_ACCOUNTS[0];
}

export function authenticateDemoUser(
  email: string,
  password: string,
): { account: DemoAccount | null; error: string | null } {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return { account: null, error: "Please enter your email address." };
  }
  if (!password) {
    return { account: null, error: "Please enter your password." };
  }

  const matched = DEMO_ACCOUNTS.find(
    (account) => account.email.toLowerCase() === normalizedEmail,
  );
  if (!matched || matched.password !== password) {
    return {
      account: null,
      error: "Invalid email or password. Use one of the demo accounts below to explore TutorDesk.",
    };
  }
  return { account: matched, error: null };
}
