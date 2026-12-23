"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  Attendance,
  ClassRoom,
  Enrollment,
  Examination,
  FeeObligation,
  Guardian,
  Homework,
  Payment,
  Result,
  Role,
  Student,
  Submission,
  Tutor,
} from "@/types";
import {
  seedAttendance,
  seedClasses,
  seedEnrollments,
  seedExams,
  seedGuardians,
  seedHomework,
  seedObligations,
  seedPayments,
  seedResults,
  seedStudents,
  seedSubmissions,
  seedTutors,
} from "@/data/seed";
import {
  allocatePayment,
  mergeSessionAttendance,
  validateEnrolment,
} from "@/lib/business-rules";
import { authenticateDemoUser, getDemoAccountByRole } from "@/lib/demo-auth";

const DEFAULT_ORG_NAME = "BrightPath Learning Centre";
const DEFAULT_ORG_ADDRESS = "Indiranagar, Bengaluru, Karnataka";

interface AppState {
  hydrated: boolean;
  isAuthenticated: boolean;
  role: Role;
  currentUserEmail: string | null;
  selectedStudentId: string;
  orgName: string;
  orgAddress: string;
  students: Student[];
  guardians: Guardian[];
  tutors: Tutor[];
  classes: ClassRoom[];
  enrollments: Enrollment[];
  attendance: Attendance[];
  obligations: FeeObligation[];
  payments: Payment[];
  homework: Homework[];
  submissions: Submission[];
  exams: Examination[];
  results: Result[];
  setHydrated: (value: boolean) => void;
  setRole: (role: Role) => void;
  loginWithCredentials: (email: string, password: string) => { ok: boolean; error: string | null; role?: Role };
  logout: () => void;
  setSelectedStudentId: (id: string) => void;
  updateOrgSettings: (orgName: string, orgAddress: string) => void;
  addStudent: (student: Student) => void;
  updateStudent: (student: Student) => void;
  withdrawStudent: (id: string) => void;
  addClass: (room: ClassRoom) => void;
  enrolStudent: (studentId: string, classId: string) => string | null;
  recordPayment: (studentId: string, amountPaise: number, method: Payment["method"]) => string | null;
  publishHomework: (homework: Homework) => void;
  submitHomework: (submission: Submission) => void;
  reviewSubmission: (id: string, feedback: string) => void;
  saveAttendance: (sessionId: string, records: { studentId: string; status: Attendance["status"] }[]) => void;
  publishExam: (id: string) => void;
  saveResult: (result: Result) => void;
  resetDemo: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      isAuthenticated: false,
      role: "owner",
      currentUserEmail: null,
      selectedStudentId: "STU-001",
      orgName: DEFAULT_ORG_NAME,
      orgAddress: DEFAULT_ORG_ADDRESS,
      students: seedStudents,
      guardians: seedGuardians,
      tutors: seedTutors,
      classes: seedClasses,
      enrollments: seedEnrollments,
      attendance: seedAttendance,
      obligations: seedObligations,
      payments: seedPayments,
      homework: seedHomework,
      submissions: seedSubmissions,
      exams: seedExams,
      results: seedResults,
      setHydrated: (hydrated) => set({ hydrated }),
      setRole: (role) => {
        const account = getDemoAccountByRole(role);
        set({
          role,
          isAuthenticated: true,
          currentUserEmail: account.email,
        });
      },
      loginWithCredentials: (email, password) => {
        const { account, error } = authenticateDemoUser(email, password);
        if (!account || error) {
          return { ok: false, error: error ?? "Unable to sign in." };
        }
        set({
          role: account.role,
          isAuthenticated: true,
          currentUserEmail: account.email,
          selectedStudentId: account.linkedStudentId ?? get().selectedStudentId,
        });
        return { ok: true, error: null, role: account.role };
      },
      logout: () => set({ isAuthenticated: false, currentUserEmail: null }),
      setSelectedStudentId: (selectedStudentId) => set({ selectedStudentId }),
      updateOrgSettings: (orgName, orgAddress) =>
        set({
          orgName: orgName.trim() || DEFAULT_ORG_NAME,
          orgAddress: orgAddress.trim() || DEFAULT_ORG_ADDRESS,
        }),
      addStudent: (student) => set((s) => ({ students: [student, ...s.students] })),
      updateStudent: (student) =>
        set((s) => ({ students: s.students.map((x) => (x.id === student.id ? student : x)) })),
      withdrawStudent: (id) =>
        set((s) => ({
          students: s.students.map((x) => (x.id === id ? { ...x, status: "Withdrawn" } : x)),
          enrollments: s.enrollments.map((e) =>
            e.studentId === id ? { ...e, status: "Completed" } : e,
          ),
        })),
      addClass: (room) => set((s) => ({ classes: [room, ...s.classes] })),
      enrolStudent: (studentId, classId) => {
        const s = get();
        const student = s.students.find((x) => x.id === studentId);
        const room = s.classes.find((x) => x.id === classId);
        const error = validateEnrolment(student, room, s.enrollments, studentId, classId);
        if (error) return error;
        set((state) => ({
          enrollments: [
            ...state.enrollments,
            {
              id: `ENR-${Date.now()}`,
              studentId,
              classId,
              status: "Active",
              startDate: "2026-12-19",
            },
          ],
        }));
        return null;
      },
      recordPayment: (studentId, amountPaise, method) => {
        if (amountPaise <= 0) return "Enter a valid payment amount.";
        const s = get();
        const allocation = allocatePayment(s.obligations, studentId, amountPaise);
        if (allocation.allocatedPaise === 0) return "No outstanding obligation found.";
        const payment: Payment = {
          id: `PAY-${Date.now()}`,
          studentId,
          amountPaise: allocation.allocatedPaise,
          date: "2026-12-19",
          method,
          allocations: allocation.allocations,
        };
        set((state) => ({
          obligations: allocation.obligations,
          payments: [payment, ...state.payments],
        }));
        return null;
      },
      publishHomework: (homework) => set((s) => ({ homework: [homework, ...s.homework] })),
      submitHomework: (submission) =>
        set((s) => ({
          submissions: [
            submission,
            ...s.submissions.filter(
              (x) =>
                !(x.homeworkId === submission.homeworkId && x.studentId === submission.studentId),
            ),
          ],
        })),
      reviewSubmission: (id, feedback) =>
        set((s) => ({
          submissions: s.submissions.map((x) =>
            x.id === id ? { ...x, status: "Reviewed", feedback } : x,
          ),
        })),
      saveAttendance: (sessionId, records) =>
        set((s) => ({
          attendance: mergeSessionAttendance(s.attendance, sessionId, records),
        })),
      publishExam: (id) =>
        set((s) => ({
          exams: s.exams.map((e) => (e.id === id ? { ...e, published: true } : e)),
        })),
      saveResult: (result) =>
        set((s) => ({
          results: [
            ...s.results.filter(
              (r) => !(r.examId === result.examId && r.studentId === result.studentId),
            ),
            result,
          ],
        })),
      resetDemo: () =>
        set({
          role: "owner",
          currentUserEmail: null,
          selectedStudentId: "STU-001",
          orgName: DEFAULT_ORG_NAME,
          orgAddress: DEFAULT_ORG_ADDRESS,
          students: seedStudents,
          guardians: seedGuardians,
          tutors: seedTutors,
          classes: seedClasses,
          enrollments: seedEnrollments,
          attendance: seedAttendance,
          obligations: seedObligations,
          payments: seedPayments,
          homework: seedHomework,
          submissions: seedSubmissions,
          exams: seedExams,
          results: seedResults,
        }),
    }),
    {
      name: "tutordesk:app",
      storage: createJSONStorage(() => localStorage),
      version: 1,
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
