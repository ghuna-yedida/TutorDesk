export type Role = "owner" | "tutor" | "student" | "parent";
export type StudentStatus = "Enquiry" | "Admitted" | "Active" | "On Hold" | "Withdrawn";

export interface Student {
  id: string;
  name: string;
  initials: string;
  dob: string;
  phone: string;
  email: string;
  address: string;
  admissionDate: string;
  status: StudentStatus;
  guardianIds: string[];
  notes: string;
}

export interface Guardian {
  id: string;
  name: string;
  phone: string;
  email: string;
  relationship: string;
  studentIds: string[];
}

export interface Tutor {
  id: string;
  name: string;
  phone: string;
  email: string;
  subjects: string[];
  status: "Active" | "Inactive";
}

export interface ClassRoom {
  id: string;
  name: string;
  subject: string;
  tutorId: string;
  type: "Individual" | "Group";
  capacity: number;
  feePaise: number;
  status: "Active" | "Completed";
  schedule: string;
  room: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  classId: string;
  status: "Active" | "Completed" | "Transferred";
  startDate: string;
}

export interface Attendance {
  id: string;
  sessionId: string;
  studentId: string;
  status: "Present" | "Absent" | "Late" | "Excused";
  date: string;
}

export interface FeeObligation {
  id: string;
  studentId: string;
  period: string;
  amountPaise: number;
  paidPaise: number;
  status: "Pending" | "Partially Paid" | "Paid" | "Overdue" | "Waived";
}

export interface Payment {
  id: string;
  studentId: string;
  amountPaise: number;
  date: string;
  method: "UPI" | "Cash" | "Card" | "Bank Transfer";
  allocations: { obligationId: string; amountPaise: number }[];
}

export interface Homework {
  id: string;
  title: string;
  classId: string;
  description: string;
  dueDate: string;
  status: "Draft" | "Published";
}

export interface Submission {
  id: string;
  homeworkId: string;
  studentId: string;
  response: string;
  status: "Submitted" | "Reviewed";
  feedback: string;
  submittedAt: string;
}

export interface Examination {
  id: string;
  title: string;
  classId: string;
  date: string;
  subjects: { name: string; maxMarks: number }[];
  published: boolean;
}

export interface Result {
  id: string;
  examId: string;
  studentId: string;
  marks: Record<string, number>;
  percentage: number;
  grade: string;
}
