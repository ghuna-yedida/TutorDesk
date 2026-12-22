import { describe, expect, it } from "vitest";
import {
  allocatePayment,
  applyDiscount,
  attendancePercentage,
  calculateResult,
  canAccessRole,
  mergeSessionAttendance,
  validateEnrolment,
  validateMarks,
  waiveObligation,
} from "@/lib/business-rules";
import type { Attendance, FeeObligation, Student } from "@/types";

describe("fee business rules", () => {
  it("allocates a partial payment across the oldest obligation first", () => {
    const obligations: FeeObligation[] = [
      { id: "A", studentId: "S", period: "1", amountPaise: 10000, paidPaise: 6000, status: "Partially Paid" },
      { id: "B", studentId: "S", period: "2", amountPaise: 10000, paidPaise: 0, status: "Pending" },
    ];
    const result = allocatePayment(obligations, "S", 5000);
    expect(result.obligations[0]).toMatchObject({ paidPaise: 10000, status: "Paid" });
    expect(result.obligations[1]).toMatchObject({ paidPaise: 1000, status: "Partially Paid" });
    expect(result.allocatedPaise).toBe(5000);
  });

  it("rejects zero, negative and fractional payments", () => {
    expect(allocatePayment([], "S", 0).allocatedPaise).toBe(0);
    expect(allocatePayment([], "S", -100).allocatedPaise).toBe(0);
    expect(allocatePayment([], "S", 100.5).allocatedPaise).toBe(0);
  });

  it("applies discounts and waivers without negative balances", () => {
    expect(applyDiscount(10000, 25)).toBe(7500);
    expect(applyDiscount(10000, 150)).toBe(0);
    expect(applyDiscount(-1, 10)).toBe(0);
    expect(waiveObligation({ id: "A", studentId: "S", period: "1", amountPaise: 10000, paidPaise: 2000, status: "Partially Paid" })).toMatchObject({ paidPaise: 10000, status: "Waived" });
  });
});

describe("attendance rules", () => {
  it("calculates attendance and handles no records", () => {
    const records: Attendance[] = [
      { id: "1", sessionId: "X", studentId: "S", status: "Present", date: "2026-12-19" },
      { id: "2", sessionId: "X", studentId: "S", status: "Absent", date: "2026-12-20" },
      { id: "3", sessionId: "Y", studentId: "T", status: "Late", date: "2026-12-21" },
    ];
    expect(attendancePercentage(records, "S")).toBe(50);
    expect(attendancePercentage([], "S")).toBe(0);
  });

  it("prevents duplicate session attendance and replaces prior records", () => {
    const existing: Attendance[] = [
      { id: "ATT-X-S", sessionId: "X", studentId: "S", status: "Absent", date: "2026-12-18" },
      { id: "ATT-Y-S", sessionId: "Y", studentId: "S", status: "Present", date: "2026-12-18" },
    ];
    const merged = mergeSessionAttendance(existing, "X", [
      { studentId: "S", status: "Present" },
      { studentId: "S", status: "Late" },
    ]);
    expect(merged.filter((record) => record.sessionId === "X")).toHaveLength(1);
    expect(merged.find((record) => record.sessionId === "X")).toMatchObject({ studentId: "S", status: "Late" });
  });
});

describe("enrolment and academic rules", () => {
  const student: Student = { id: "S", name: "Student", initials: "S", dob: "", phone: "", email: "", address: "", admissionDate: "", status: "Active", guardianIds: [], notes: "" };

  it("validates withdrawn, missing, duplicate and individual-capacity cases", () => {
    expect(validateEnrolment({ ...student, status: "Withdrawn" }, { type: "Group", capacity: 10 }, [], "S", "C")).toContain("Inactive");
    expect(validateEnrolment(student, undefined, [], "S", "C")).toContain("not found");
    expect(validateEnrolment(student, { type: "Group", capacity: 10 }, [{ id: "E", studentId: "S", classId: "C", status: "Active", startDate: "" }], "S", "C")).toContain("already");
    expect(validateEnrolment(student, { type: "Individual", capacity: 1 }, [{ id: "E", studentId: "T", classId: "C", status: "Active", startDate: "" }], "S", "C")).toContain("only one");
  });

  it("rejects capacity at or above the limit", () => {
    expect(validateEnrolment(student, { type: "Group", capacity: 2 }, [
      { id: "1", studentId: "A", classId: "C", status: "Active", startDate: "" },
      { id: "2", studentId: "B", classId: "C", status: "Active", startDate: "" },
    ], "S", "C")).toContain("capacity");
  });

  it("validates marks and calculates grades at boundaries", () => {
    const subjects = [{ name: "Math", maxMarks: 100 }, { name: "Science", maxMarks: 100 }];
    expect(validateMarks({ Math: 100, Science: 60 }, subjects)).toBeNull();
    expect(validateMarks({ Math: 101, Science: 60 }, subjects)).toContain("between");
    expect(validateMarks({ Math: 60 }, subjects)).toContain("Missing");
    expect(calculateResult({ Math: 90, Science: 90 }, subjects)).toEqual({ percentage: 90, grade: "A+" });
  });
});

describe("role permissions", () => {
  it("allows only routes permitted for each role", () => {
    expect(canAccessRole("owner", "/reports")).toBe(true);
    expect(canAccessRole("tutor", "/reports")).toBe(false);
    expect(canAccessRole("student", "/fees")).toBe(true);
    expect(canAccessRole("parent", "/students")).toBe(false);
  });
});
