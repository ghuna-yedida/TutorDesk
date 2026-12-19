"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/stores/app-store";
import {
  ArrowUpRight,
  CalendarDays,
  GraduationCap,
  IndianRupee,
  School,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function Dashboard() {
  const router = useRouter();
  const s = useAppStore();
  const [addOpen, setAddOpen] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const activeStudents = s.students.filter(
    (student) => student.status === "Active",
  ).length;
  const activeTutors = s.tutors.filter(
    (tutor) => tutor.status === "Active",
  ).length;
  const activeClasses = s.classes.filter(
    (room) => room.status === "Active",
  ).length;
  const collectedPaise = s.obligations.reduce(
    (sum, obligation) => sum + obligation.paidPaise,
    0,
  );
  const outstandingPaise = s.obligations.reduce(
    (sum, obligation) => sum + obligation.amountPaise - obligation.paidPaise,
    0,
  );
  const attendanceRecords = s.attendance;
  const presentCount = attendanceRecords.filter(
    (record) => record.status === "Present",
  ).length;
  const attendancePct = attendanceRecords.length
    ? Math.round((presentCount / attendanceRecords.length) * 100)
    : 0;
  const studentRecords = attendanceRecords.filter(
    (record) => record.studentId === s.selectedStudentId,
  );
  const studentAttendance = studentRecords.length
    ? Math.round(
        (studentRecords.filter((record) => record.status === "Present").length /
          studentRecords.length) *
          100,
      )
    : 0;

  const feeTrend = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map(
    (month, index) => ({
      month,
      value:
        index === 5
          ? Math.round(collectedPaise / 100)
          : Math.round(
              s.payments
                .filter((payment) =>
                  payment.date.startsWith(
                    `2026-${String(index + 7).padStart(2, "0")}`,
                  ),
                )
                .reduce((sum, payment) => sum + payment.amountPaise, 0) / 100,
            ),
    }),
  );

  const ownerCards = [
    {
      label: "Active students",
      value: activeStudents,
      detail: `of ${s.students.length} students`,
      icon: Users,
      tone: "purple",
    },
    {
      label: "Active tutors",
      value: activeTutors,
      detail: "Teaching team",
      icon: GraduationCap,
      tone: "green",
    },
    {
      label: "Active classes",
      value: activeClasses,
      detail: "Across all subjects",
      icon: School,
      tone: "blue",
    },
    {
      label: "Outstanding fees",
      value: `₹${(outstandingPaise / 100).toLocaleString("en-IN")}`,
      detail: "Current balance",
      icon: IndianRupee,
      tone: "amber",
    },
  ];
  const roleCards =
    s.role === "student"
      ? [
          {
            label: "Attendance",
            value: `${studentAttendance}%`,
            detail: "Selected student",
            icon: CalendarDays,
            tone: "green",
          },
          {
            label: "Active classes",
            value: s.enrollments.filter(
              (e) =>
                e.studentId === s.selectedStudentId && e.status === "Active",
            ).length,
            detail: "Enrolled now",
            icon: School,
            tone: "blue",
          },
          {
            label: "Homework",
            value: s.homework.length,
            detail: "Published assignments",
            icon: GraduationCap,
            tone: "purple",
          },
          {
            label: "Outstanding fees",
            value: `₹${(s.obligations.filter((o) => o.studentId === s.selectedStudentId).reduce((sum, o) => sum + o.amountPaise - o.paidPaise, 0) / 100).toLocaleString("en-IN")}`,
            detail: "Your balance",
            icon: IndianRupee,
            tone: "amber",
          },
        ]
      : s.role === "tutor"
        ? [
            {
              label: "My classes",
              value: s.classes.filter((c) => c.tutorId === s.tutors[0]?.id)
                .length,
              detail: "Assigned schedule",
              icon: School,
              tone: "purple",
            },
            {
              label: "Students",
              value: s.enrollments.filter((e) =>
                s.classes
                  .filter((c) => c.tutorId === s.tutors[0]?.id)
                  .some((c) => c.id === e.classId),
              ).length,
              detail: "Across assigned classes",
              icon: Users,
              tone: "green",
            },
            {
              label: "Homework",
              value: s.homework.length,
              detail: "Published work",
              icon: GraduationCap,
              tone: "blue",
            },
            {
              label: "Attendance",
              value: `${attendancePct}%`,
              detail: "Overall records",
              icon: CalendarDays,
              tone: "amber",
            },
          ]
        : [
            {
              label: "My student",
              value: s.selectedStudentId,
              detail:
                s.students.find((student) => student.id === s.selectedStudentId)
                  ?.name || "No student selected",
              icon: Users,
              tone: "purple",
            },
            {
              label: "Attendance",
              value: `${studentAttendance}%`,
              detail: "Current term",
              icon: CalendarDays,
              tone: "green",
            },
            {
              label: "Homework",
              value: s.submissions.filter(
                (submission) => submission.studentId === s.selectedStudentId,
              ).length,
              detail: "Submitted assignments",
              icon: GraduationCap,
              tone: "blue",
            },
            {
              label: "Outstanding fees",
              value: `₹${(s.obligations.filter((o) => o.studentId === s.selectedStudentId).reduce((sum, o) => sum + o.amountPaise - o.paidPaise, 0) / 100).toLocaleString("en-IN")}`,
              detail: "Your balance",
              icon: IndianRupee,
              tone: "amber",
            },
          ];
  const cards = s.role === "owner" ? ownerCards : roleCards;
  const greeting =
    s.role === "owner"
      ? "Good morning, Amit"
      : s.role === "tutor"
        ? "Good morning, Rahul"
        : s.role === "student"
          ? "Your learning overview"
          : "Family overview";

  function addStudent() {
    const name = studentName.trim();
    if (!name) return;
    s.addStudent({
      id: `STU-${Date.now()}`,
      name,
      initials: name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2),
      dob: "2012-01-01",
      phone: studentPhone,
      email: studentEmail,
      address: "Bengaluru",
      admissionDate: "2026-12-19",
      status: "Active",
      guardianIds: [],
      notes: "",
    });
    setStudentName("");
    setStudentPhone("");
    setStudentEmail("");
    setAddOpen(false);
  }

  return (
    <div>
      <div className="page-heading page-heading-row">
        <div>
          <p>Saturday, 19 December</p>
          <h1 style={{ marginTop: 5 }}>{greeting}</h1>
        </div>
        {s.role === "owner" && (
          <button
            type="button"
            className="btn-premium"
            onClick={() => setAddOpen(true)}
          >
            <span aria-hidden="true">+</span> Add student
          </button>
        )}
      </div>

      <div className="metric-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div className="card metric-card" key={card.label}>
              <div className="metric-top">
                <span className={`metric-icon ${card.tone}`}>
                  <Icon size={20} />
                </span>
                <ArrowUpRight size={16} />
              </div>
              <strong className="metric-value">{card.value}</strong>
              <div className="metric-bottom">
                <span>{card.label}</span>
                <small>{card.detail}</small>
              </div>
            </div>
          );
        })}
      </div>

      {s.role === "owner" && (
        <div className="content-grid two-column">
          <div className="card chart-card">
            <div className="chart-heading">
              <div>
                <b>Fee collection</b>
                <small>Last 6 months</small>
              </div>
              <strong>₹{(collectedPaise / 100000).toFixed(1)}L</strong>
            </div>
            <div className="chart-area">
              <ResponsiveContainer>
                <AreaChart data={feeTrend}>
                  <defs>
                    <linearGradient id="fee" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--primary)"
                        stopOpacity=".28"
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--primary)"
                        stopOpacity="0"
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis hide />
                  <Tooltip
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString("en-IN")}`,
                      "Collected",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="var(--primary)"
                    strokeWidth={3}
                    fill="url(#fee)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card chart-card">
            <div className="chart-heading">
              <div>
                <b>Attendance today</b>
                <small>Across recorded sessions</small>
              </div>
            </div>
            <div className="attendance-ring">
              <div className="ring-chart">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={[
                        { value: attendancePct },
                        { value: 100 - attendancePct },
                      ]}
                      innerRadius={48}
                      outerRadius={68}
                      dataKey="value"
                      stroke="none"
                    >
                      <Cell fill="var(--success)" />
                      <Cell fill="var(--chart-track)" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div>
                <strong>{attendancePct}%</strong>
                <small>overall attendance</small>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="content-grid two-column">
        <div className="card sessions-card">
          <div className="section-heading">
            <b>Upcoming sessions</b>
            <button onClick={() => router.push("/timetable")}>
              View timetable
            </button>
          </div>
          <div className="session-list">
            {s.classes.slice(0, 4).map((room, index) => (
              <button
                className="session-row"
                key={room.id}
                onClick={() => router.push("/timetable")}
              >
                <span className={`date-block ${index % 2 ? "warm" : "purple"}`}>
                  <small>{index % 2 ? "TODAY" : "TUE"}</small>
                  <b>{20 + index}</b>
                </span>
                <span className="session-copy">
                  <b>{room.name}</b>
                  <small>
                    {room.schedule} · {room.room}
                  </small>
                </span>
                <span className="badge">{room.type}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card payments-card">
          <div className="section-heading">
            <b>Recent payments</b>
            <button onClick={() => router.push("/fees")}>View fees</button>
          </div>
          <div className="payment-list">
            {s.payments.slice(0, 5).map((payment) => {
              const payer = s.students.find(
                (student) => student.id === payment.studentId,
              );
              return (
                <div className="payment-row" key={payment.id}>
                  <span className="payment-avatar">
                    {payer?.initials || "TD"}
                  </span>
                  <span className="payment-copy">
                    <b>{payer?.name}</b>
                    <small>
                      {payment.method} · {payment.date}
                    </small>
                  </span>
                  <strong>
                    +₹{(payment.amountPaise / 100).toLocaleString("en-IN")}
                  </strong>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {addOpen && (
        <div
          role="presentation"
          onMouseDown={() => setAddOpen(false)}
          style={{
            position: "fixed",
            zIndex: 80,
            inset: 0,
            background: "rgba(7,22,37,.55)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: 20,
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-add-student-title"
            className="card"
            onMouseDown={(event) => event.stopPropagation()}
            style={{ width: "min(480px, 100%)", padding: 22 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <span style={{ color: "var(--gold)", fontSize: 10, fontWeight: 850, letterSpacing: ".12em" }}>STUDENT RECORD</span>
                <h2 id="dashboard-add-student-title" style={{ margin: "5px 0 18px", fontSize: 22 }}>Add student</h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setAddOpen(false)}
                style={{ width: 34, height: 34, border: "1px solid var(--border)", borderRadius: 9, background: "var(--surface)", color: "var(--text-secondary)", fontSize: 20 }}
              >
                ×
              </button>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 750 }}>
                Full name
                <input className="field" autoFocus placeholder="Student name" value={studentName} onChange={(event) => setStudentName(event.target.value)} />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 750 }}>
                Phone
                <input className="field" placeholder="+91 98..." value={studentPhone} onChange={(event) => setStudentPhone(event.target.value)} />
              </label>
              <label style={{ display: "grid", gap: 6, fontSize: 12, fontWeight: 750 }}>
                Email
                <input className="field" type="email" placeholder="student@example.in" value={studentEmail} onChange={(event) => setStudentEmail(event.target.value)} />
              </label>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                <button type="button" className="btn-secondary" onClick={() => setAddOpen(false)}>Cancel</button>
                <button type="button" className="btn-premium" disabled={!studentName.trim()} onClick={addStudent}>Add student</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .metric-card{padding:18px}.metric-top{display:flex;justify-content:space-between;align-items:center;color:var(--text-tertiary)}.metric-icon{width:40px;height:40px;border-radius:11px;display:grid;place-items:center}        .metric-icon.purple{background:var(--gold-subtle);color:var(--gold)}.metric-icon.green{background:var(--success-subtle);color:var(--success)}.metric-icon.blue{background:var(--primary-subtle);color:var(--primary)}.metric-icon.amber{background:var(--gold-subtle);color:var(--gold)}
        .metric-value{display:block;font-size:27px;letter-spacing:-.035em;margin-top:14px}.metric-bottom{display:flex;justify-content:space-between;align-items:flex-end;gap:8;margin-top:5;font-size:12;color:var(--text-secondary)}.metric-bottom small{color:var(--text-tertiary);font-size:10;text-align:right}
        .chart-card{padding:20px}.chart-heading,.section-heading{display:flex;justify-content:space-between;align-items:flex-start}.chart-heading>div{display:flex;flex-direction:column}.chart-heading small{color:var(--text-secondary);font-size:12;margin-top:4}.chart-heading strong{color:var(--success)}.chart-area{height:220px;margin-top:18}.attendance-ring{height:220px;display:flex;align-items:center;justify-content:center;gap:12}.ring-chart{width:150px;height:150px}.attendance-ring strong{display:block;font-size:30px}.attendance-ring small{display:block;font-size:12;color:var(--text-secondary);margin-top:3px}
        .sessions-card,.payments-card{padding:20px}.section-heading b{font-size:14}.section-heading button{border:0;background:transparent;color:var(--primary);font-size:12;font-weight:750}.session-list,.payment-list{display:grid;gap:6;margin-top:12}.session-row{width:100%;border:0;border-bottom:1px solid var(--border);background:transparent;color:var(--text-primary);display:flex;align-items:center;gap:12;padding:8px 0;text-align:left}.session-row:last-child{border-bottom:0}.session-row:hover .session-copy b{color:var(--primary)}.date-block{width:44px;height:44px;flex:none;border-radius:9px;display:flex;flex-direction:column;align-items:center;justify-content:center}.date-block.purple{background:var(--primary-subtle);color:var(--primary)}.date-block.warm{background:var(--warning-subtle);color:var(--warning)}.date-block small{font-size:8;font-weight:850}.date-block b{font-size:15}.session-copy{flex:1;display:flex;flex-direction:column}.session-copy b{font-size:13}.session-copy small{color:var(--text-secondary);font-size:11;margin-top:4}
        .payment-row{min-height:48px;display:flex;align-items:center;gap:10}.payment-avatar{width:36px;height:36px;border-radius:50%;background:var(--success-subtle);color:var(--success);display:grid;place-items:center;font-size:11;font-weight:850}.payment-copy{flex:1;display:flex;flex-direction:column}.payment-copy b{font-size:12}.payment-copy small{font-size:10;color:var(--text-secondary);margin-top:3px}.payment-row strong{font-size:12;color:var(--success)}
        @media(max-width:640px){.metric-card{padding:14px}.metric-value{font-size:23px}.metric-bottom{display:block}.metric-bottom small{display:block;margin-top:3px;text-align:left}.chart-card,.sessions-card,.payments-card{padding:16px}.attendance-ring{gap:4}.ring-chart{width:130px;height:130px}.session-row .badge{display:none}}
      `}</style>
    </div>
  );
}
