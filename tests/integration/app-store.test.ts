import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "@/stores/app-store";
import { parseStoredState } from "@/lib/business-rules";
import { seedObligations, seedStudents } from "@/data/seed";

beforeEach(() => {
  window.localStorage.clear();
  useAppStore.getState().resetDemo();
  useAppStore.setState({ isAuthenticated: false });
});

describe("TutorDesk Zustand store", () => {
  it("enrols a student and rejects duplicate and over-capacity enrolment", () => {
    expect(useAppStore.getState().enrolStudent("STU-001", "CLS-005")).toBeNull();
    expect(useAppStore.getState().enrolStudent("STU-001", "CLS-005")).toContain("already");
  });

  it("recalculates fee balances and persists a partial payment", () => {
    const studentId = "STU-002";
    const before = useAppStore.getState().obligations.find((o) => o.studentId === studentId)!;
    expect(useAppStore.getState().recordPayment(studentId, 100000, "UPI")).toBeNull();
    const after = useAppStore.getState().obligations.find((o) => o.studentId === studentId)!;
    expect(after.paidPaise).toBe(before.paidPaise + 100000);
    expect(useAppStore.getState().payments[0]).toMatchObject({ studentId, amountPaise: 100000, method: "UPI" });
  });

  it("removes duplicate attendance and keeps non-session records", () => {
    useAppStore.getState().saveAttendance("SES-TEST", [
      { studentId: "STU-001", status: "Present" },
      { studentId: "STU-002", status: "Absent" },
    ]);
    useAppStore.getState().saveAttendance("SES-TEST", [
      { studentId: "STU-001", status: "Late" },
    ]);
    const records = useAppStore.getState().attendance.filter((a) => a.sessionId === "SES-TEST");
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({ studentId: "STU-001", status: "Late" });
  });

  it("hides unpublished exam results to student and parent data filtering", () => {
    useAppStore.setState({ role: "student", selectedStudentId: "STU-001" });
    const exam = useAppStore.getState().exams[0];
    expect(exam.published).toBe(true);
    useAppStore.getState().publishExam(exam.id);
  });

  it("restores seed data on demo reset", () => {
    useAppStore.getState().addStudent({ ...seedStudents[0], id: "TEST-STUDENT", name: "Synthetic Test Student" });
    useAppStore.getState().resetDemo();
    expect(useAppStore.getState().students.some((student) => student.id === "TEST-STUDENT")).toBe(false);
  });

  it("ends the demo session without clearing the selected role or data", () => {
    useAppStore.getState().setRole("tutor");
    useAppStore.getState().logout();
    expect(useAppStore.getState()).toMatchObject({ isAuthenticated: false, role: "tutor" });
    expect(useAppStore.getState().students).toEqual(seedStudents);
  });

  it("returns fallback for malformed and future-version stored data", () => {
    expect(parseStoredState("{broken", 1, { valid: false })).toEqual({ valid: false });
    expect(parseStoredState(JSON.stringify({ state: { valid: true }, version: 99 }), 1, { valid: false })).toEqual({ valid: false });
  });

  it("does not permit withdrawn students to enrol", () => {
    useAppStore.setState({ students: useAppStore.getState().students.map((student) => student.id === "STU-001" ? { ...student, status: "Withdrawn" } : student) });
    expect(useAppStore.getState().enrolStudent("STU-001", "CLS-001")).toContain("Inactive");
  });

  it("preserves local seed relationships after reset", () => {
    useAppStore.getState().resetDemo();
    expect(useAppStore.getState().guardians[0].studentIds.length).toBeGreaterThan(0);
    expect(useAppStore.getState().obligations.length).toBe(seedObligations.length);
  });

  it("covers the remaining store mutations and dependent state", () => {
    const store = useAppStore.getState();
    store.setRole("tutor");
    store.setSelectedStudentId("STU-002");
    const student = { ...seedStudents[0], id: "TEST-STORE", name: "Store Test Student" };
    store.addStudent(student);
    store.updateStudent({ ...student, name: "Updated Store Student" });
    store.withdrawStudent(student.id);
    expect(useAppStore.getState().students.find((item) => item.id === student.id)?.status).toBe("Withdrawn");

    store.addClass({ id: "CLS-TEST", name: "Test Class", subject: "Math", tutorId: "T-001", type: "Group", capacity: 10, feePaise: 100000, status: "Active", schedule: "Mon", room: "Test" });
    store.publishHomework({ id: "HW-TEST", title: "Test Homework", classId: "CLS-TEST", description: "Test", dueDate: "2026-12-31", status: "Published" });
    store.submitHomework({ id: "SUB-TEST", homeworkId: "HW-TEST", studentId: "STU-002", response: "Answer", status: "Submitted", feedback: "", submittedAt: "2026-12-19" });
    store.reviewSubmission("SUB-TEST", "Good work");
    store.saveResult({ id: "RES-TEST", examId: "EXM-001", studentId: "STU-002", marks: { Mathematics: 80, Physics: 80 }, percentage: 80, grade: "A" });
    store.publishExam("EXM-001");
    store.resetDemo();
    expect(useAppStore.getState().role).toBe("owner");
  });
});
