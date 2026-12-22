import type {
  Attendance,
  Enrollment,
  FeeObligation,
  Homework,
  Role,
  Student,
  Submission,
} from "@/types";

export function allocatePayment(
  obligations: FeeObligation[],
  studentId: string,
  amountPaise: number,
): { obligations: FeeObligation[]; allocatedPaise: number; allocations: { obligationId: string; amountPaise: number }[] } {
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    return { obligations, allocatedPaise: 0, allocations: [] };
  }

  let remaining = amountPaise;
  const allocations: { obligationId: string; amountPaise: number }[] = [];
  const updated = obligations.map((obligation) => {
    if (obligation.studentId !== studentId || remaining <= 0) return obligation;
    const balance = obligation.amountPaise - obligation.paidPaise;
    if (balance <= 0) return obligation;
    const allocated = Math.min(balance, remaining);
    remaining -= allocated;
    allocations.push({ obligationId: obligation.id, amountPaise: allocated });
    const paidPaise = obligation.paidPaise + allocated;
    return {
      ...obligation,
      paidPaise,
      status: (paidPaise >= obligation.amountPaise ? "Paid" : "Partially Paid") as FeeObligation["status"],
    };
  });

  return { obligations: updated, allocatedPaise: amountPaise - remaining, allocations };
}

export function applyDiscount(
  amountPaise: number,
  discountPercent: number,
): number {
  if (!Number.isSafeInteger(amountPaise) || amountPaise < 0) return 0;
  if (!Number.isFinite(discountPercent) || discountPercent < 0) return amountPaise;
  return Math.round(amountPaise * (1 - Math.min(discountPercent, 100) / 100));
}

export function waiveObligation(obligation: FeeObligation): FeeObligation {
  return { ...obligation, paidPaise: obligation.amountPaise, status: "Waived" };
}

export function attendancePercentage(records: Attendance[], studentId?: string): number {
  const relevant = studentId ? records.filter((record) => record.studentId === studentId) : records;
  if (relevant.length === 0) return 0;
  const present = relevant.filter((record) => record.status === "Present").length;
  return Math.round((present / relevant.length) * 100);
}

export function mergeSessionAttendance(
  existing: Attendance[],
  sessionId: string,
  records: { studentId: string; status: Attendance["status"] }[],
  date = "2026-12-19",
): Attendance[] {
  const unique = new Map<string, Attendance>();
  for (const record of records) {
    unique.set(record.studentId, {
      id: `ATT-${sessionId}-${record.studentId}`,
      sessionId,
      studentId: record.studentId,
      status: record.status,
      date,
    });
  }
  return [
    ...existing.filter((record) => record.sessionId !== sessionId),
    ...Array.from(unique.values()),
  ];
}

export function validateEnrolment(
  student: Student | undefined,
  classRoom: { type: "Individual" | "Group"; capacity: number } | undefined,
  enrolments: Enrollment[],
  studentId: string,
  classId: string,
): string | null {
  if (!student || student.status === "Withdrawn") return "Inactive students cannot be enrolled.";
  if (!classRoom) return "Class not found.";
  if (enrolments.some((e) => e.studentId === studentId && e.classId === classId && e.status === "Active")) {
    return "This student is already enrolled.";
  }
  const count = enrolments.filter((e) => e.classId === classId && e.status === "Active").length;
  if (classRoom.type === "Individual" && count >= 1) return "Individual classes can have only one student.";
  if (classRoom.type === "Group" && count >= classRoom.capacity) return "This class is at capacity.";
  return null;
}

export function transitionHomework(
  homework: Homework,
  submission: Submission | undefined,
): Homework["status"] | "Submitted" | "Reviewed" {
  if (submission?.status === "Reviewed") return "Reviewed";
  if (submission?.status === "Submitted") return "Submitted";
  return homework.status;
}

export function validateMarks(
  marks: Record<string, number>,
  subjects: { name: string; maxMarks: number }[],
): string | null {
  for (const subject of subjects) {
    if (!Number.isFinite(marks[subject.name])) return `Missing marks for ${subject.name}.`;
    if (marks[subject.name] < 0 || marks[subject.name] > subject.maxMarks) {
      return `Marks for ${subject.name} must be between 0 and ${subject.maxMarks}.`;
    }
  }
  return null;
}

export function calculateResult(
  marks: Record<string, number>,
  subjects: { name: string; maxMarks: number }[],
): { percentage: number; grade: string } {
  if (subjects.length === 0) return { percentage: 0, grade: "N/A" };
  const earned = subjects.reduce((sum, subject) => sum + (marks[subject.name] ?? 0), 0);
  const maximum = subjects.reduce((sum, subject) => sum + subject.maxMarks, 0);
  if (maximum <= 0) return { percentage: 0, grade: "N/A" };
  const percentage = (earned / maximum) * 100;
  const grade = percentage >= 90 ? "A+" : percentage >= 80 ? "A" : percentage >= 70 ? "B" : percentage >= 60 ? "C" : "D";
  return { percentage: Math.round(percentage * 100) / 100, grade };
}

export function canPublishResults(subjectCount: number, markError: string | null): boolean {
  return subjectCount > 0 && markError === null;
}

export function canAccessRole(role: Role, route: string): boolean {
  const roleRoutes: Record<Role, string[]> = {
    owner: ["/dashboard", "/students", "/guardians", "/tutors", "/classes", "/timetable", "/attendance", "/fees", "/homework", "/examinations", "/announcements", "/reports", "/settings"],
    tutor: ["/dashboard", "/classes", "/timetable", "/attendance", "/homework", "/examinations", "/announcements"],
    student: ["/dashboard", "/timetable", "/attendance", "/fees", "/homework", "/examinations", "/announcements"],
    parent: ["/dashboard", "/timetable", "/attendance", "/fees", "/homework", "/examinations", "/announcements"],
  };
  return roleRoutes[role].includes(route);
}

export function filterByRole(
  items: { studentId: string }[],
  role: Role,
  selectedStudentId: string,
): { studentId: string }[] {
  return role === "owner" || role === "tutor"
    ? items
    : items.filter((item) => item.studentId === selectedStudentId);
}

export function parseStoredState<T>(
  raw: string | null,
  expectedVersion: number,
  fallback: T,
): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as { state?: T; version?: number };
    if (parsed.version !== undefined && parsed.version > expectedVersion) return fallback;
    if (!parsed.state || typeof parsed.state !== "object") return fallback;
    return parsed.state;
  } catch {
    return fallback;
  }
}
