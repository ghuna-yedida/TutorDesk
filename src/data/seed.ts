import { Attendance, ClassRoom, Enrollment, Examination, FeeObligation, Guardian, Homework, Payment, Result, Student, Submission, Tutor } from "@/types";

export const seedStudents: Student[] = Array.from({ length: 18 }, (_, i) => ({
  id: `STU-${String(i + 1).padStart(3, "0")}`,
  name: ["Aarav Sharma","Vivaan Iyer","Ananya Reddy","Diya Kapoor","Kabir Mehta","Saanvi Das","Arjun Nair","Ishita Gupta","Reyansh Singh","Myra Joshi","Vihaan Patel","Aditi Rao","Rudra Verma","Navya Bhat","Aditya Jain","Zoya Khan","Shaurya Bose","Prisha Malhotra"][i],
  initials: ["Aarav Sharma","Vivaan Iyer","Ananya Reddy","Diya Kapoor","Kabir Mehta","Saanvi Das","Arjun Nair","Ishita Gupta","Reyansh Singh","Myra Joshi","Vihaan Patel","Aditi Rao","Rudra Verma","Navya Bhat","Aditya Jain","Zoya Khan","Shaurya Bose","Prisha Malhotra"][i].split(" ").map(x => x[0]).join(""),
  dob: `2012-${String((i % 12) + 1).padStart(2,"0")}-${String((i % 27) + 1).padStart(2,"0")}`,
  phone: `+91 98${String(10000000 + i * 137).padStart(8,"0")}`,
  email: `student${i + 1}@example.in`,
  address: `${12 + i}, Indiranagar, Bengaluru`,
  admissionDate: `2025-${String((i % 8) + 1).padStart(2,"0")}-${String((i % 20) + 5).padStart(2,"0")}`,
  status: i === 15 ? "On Hold" : i === 17 ? "Withdrawn" : "Active",
  guardianIds: [`G-${String((i % 10) + 1).padStart(3,"0")}`],
  notes: i % 4 === 0 ? "Excels in written work." : "",
}));

export const seedGuardians: Guardian[] = Array.from({ length: 10 }, (_, i) => ({
  id: `G-${String(i + 1).padStart(3,"0")}`,
  name: ["Rajesh Sharma","Meena Iyer","Vikram Reddy","Neha Kapoor","Sanjay Mehta","Pooja Das","Rohit Nair","Kavita Gupta","Anil Singh","Seema Joshi"][i],
  phone: `+91 99${String(10000000 + i * 211).padStart(8,"0")}`,
  email: `guardian${i + 1}@example.in`,
  relationship: i % 2 ? "Mother" : "Father",
  studentIds: seedStudents.filter(s => s.guardianIds.includes(`G-${String(i + 1).padStart(3,"0")}`)).map(s => s.id),
}));

export const seedTutors: Tutor[] = [
  { id:"T-001", name:"Dr. Rahul Menon", phone:"+91 98710 11223", email:"rahul@tutordesk.in", subjects:["Mathematics","Physics"], status:"Active" },
  { id:"T-002", name:"Sneha Krishnan", phone:"+91 98711 24568", email:"sneha@tutordesk.in", subjects:["English","Social Science"], status:"Active" },
  { id:"T-003", name:"Imran Sheikh", phone:"+91 98712 35411", email:"imran@tutordesk.in", subjects:["Chemistry","Science"], status:"Active" },
  { id:"T-004", name:"Priya Nambiar", phone:"+91 98713 89920", email:"priya@tutordesk.in", subjects:["Biology","Mathematics"], status:"Active" },
];

export const seedClasses: ClassRoom[] = [
  { id:"CLS-001", name:"Advanced Mathematics", subject:"Mathematics", tutorId:"T-001", type:"Group", capacity:12, feePaise:350000, status:"Active", schedule:"Mon, Wed, Fri · 4:00 PM", room:"Room 3" },
  { id:"CLS-002", name:"Physics Mastery", subject:"Physics", tutorId:"T-001", type:"Group", capacity:10, feePaise:320000, status:"Active", schedule:"Tue, Thu · 5:30 PM", room:"Lab 1" },
  { id:"CLS-003", name:"English Foundation", subject:"English", tutorId:"T-002", type:"Group", capacity:15, feePaise:280000, status:"Active", schedule:"Mon, Thu · 3:30 PM", room:"Room 2" },
  { id:"CLS-004", name:"Chemistry Individual", subject:"Chemistry", tutorId:"T-003", type:"Individual", capacity:1, feePaise:500000, status:"Active", schedule:"Sat · 10:00 AM", room:"Study Room" },
  { id:"CLS-005", name:"Science Sprint", subject:"Science", tutorId:"T-003", type:"Group", capacity:12, feePaise:300000, status:"Active", schedule:"Tue, Sat · 11:00 AM", room:"Lab 2" },
];

export const seedEnrollments: Enrollment[] = seedStudents.slice(0,16).flatMap((s,i) => [
  { id:`ENR-${i}-1`, studentId:s.id, classId:seedClasses[i % seedClasses.length].id, status:"Active" as const, startDate:"2026-01-01" },
]);

export const seedAttendance: Attendance[] = seedEnrollments.slice(0,40).flatMap((e,i) =>
  [0,1,2].map((d) => ({ id:`ATT-${i}-${d}`, sessionId:`SES-${e.classId}-${d}`, studentId:e.studentId, status:(i+d)%7===0?"Absent":(i+d)%9===0?"Late":"Present" as "Present"|"Absent"|"Late", date:`2026-12-${15-d}` }))
);

export const seedObligations: FeeObligation[] = seedStudents.slice(0,16).map((s,i) => ({
  id:`OBL-${i+1}`, studentId:s.id, period:"2026-12", amountPaise:350000,
  paidPaise:i % 5 === 0 ? 350000 : i % 3 === 0 ? 175000 : 0,
  status:i % 5 === 0 ? "Paid" : i % 3 === 0 ? "Partially Paid" : i % 4 === 0 ? "Overdue" : "Pending",
}));

export const seedPayments: Payment[] = seedObligations.filter(o => o.paidPaise > 0).map((o,i) => ({
  id:`PAY-${String(i+1).padStart(3,"0")}`, studentId:o.studentId, amountPaise:o.paidPaise, date:`2026-12-${String(2+i).padStart(2,"0")}`,
  method:(["UPI","Cash","Bank Transfer"] as const)[i%3],
  allocations:[{ obligationId:o.id, amountPaise:o.paidPaise }],
}));

export const seedHomework: Homework[] = [
  { id:"HW-001", title:"Quadratic Equations Practice", classId:"CLS-001", description:"Complete exercises 4.1 to 4.4 with working shown.", dueDate:"2026-12-22", status:"Published" },
  { id:"HW-002", title:"Reading Comprehension", classId:"CLS-003", description:"Read the assigned passage and answer comprehension questions.", dueDate:"2026-12-21", status:"Published" },
  { id:"HW-003", title:"Newton's Laws Worksheet", classId:"CLS-002", description:"Solve all numerical problems using SI units.", dueDate:"2026-12-24", status:"Published" },
];

export const seedSubmissions: Submission[] = [
  { id:"SUB-001", homeworkId:"HW-001", studentId:"STU-001", response:"Completed questions 1–12. Added formula working.", status:"Reviewed", feedback:"Excellent method. Review question 8.", submittedAt:"2026-12-18" },
  { id:"SUB-002", homeworkId:"HW-001", studentId:"STU-002", response:"Submitted my worksheet scan.", status:"Submitted", feedback:"", submittedAt:"2026-12-19" },
];

export const seedExams: Examination[] = [
  { id:"EXM-001", title:"Term 1 Assessment", classId:"CLS-001", date:"2026-12-28", subjects:[{name:"Mathematics",maxMarks:100},{name:"Physics",maxMarks:100}], published:true },
];

export const seedResults: Result[] = seedStudents.slice(0,8).map((s,i) => {
  const marks = { Mathematics:76+i*2, Physics:70+i*3 };
  const percentage = (marks.Mathematics+marks.Physics)/2;
  return { id:`RES-${i+1}`, examId:"EXM-001", studentId:s.id, marks, percentage, grade:percentage>=90?"A+":percentage>=80?"A":percentage>=70?"B":"C" };
});
