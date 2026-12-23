"use client";

import Link from "next/link";
import { useAppStore } from "@/stores/app-store";
import { staticAnnouncements } from "@/data/announcements";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  IndianRupee,
  School,
  Users,
} from "lucide-react";

function currency(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function buildMonthlyPayments(payments: { date: string; amountPaise: number }[]) {
  const grouped = new Map<string, number>();
  for (const payment of payments) {
    const month = payment.date.slice(0, 7);
    grouped.set(month, (grouped.get(month) || 0) + payment.amountPaise);
  }
  const latest = [...grouped.keys()].sort().pop();
  if (!latest) return [];
  const [year, month] = latest.split("-").map(Number);
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 1 - (5 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      amount: Math.round((grouped.get(key) || 0) / 100),
      key,
    };
  });
}

function buildEnrolmentTrend(students: { admissionDate: string }[]) {
  const grouped = new Map<string, number>();
  for (const student of students) {
    const month = student.admissionDate.slice(0, 7);
    grouped.set(month, (grouped.get(month) || 0) + 1);
  }
  const latest = [...grouped.keys()].sort().pop();
  if (!latest) return [];
  const [year, month] = latest.split("-").map(Number);
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(year, month - 1 - (5 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return {
      month: date.toLocaleDateString("en-IN", { month: "short" }),
      students: grouped.get(key) || 0,
    };
  });
}

export default function Dashboard() {
  const s = useAppStore();
  const studentScoped = s.role === "student" || s.role === "parent";
  const activeClasses = s.classes.filter((c) => c.status === "Active");
  const activeEnrollments = s.enrollments.filter((e) => e.status === "Active");
  const studentClassIds = new Set(
    activeEnrollments.filter((e) => e.studentId === s.selectedStudentId).map((e) => e.classId),
  );
  const classesForRole =
    s.role === "tutor"
      ? activeClasses.filter((c) => c.tutorId === "T-001")
      : studentScoped
        ? activeClasses.filter((c) => studentClassIds.has(c.id))
        : activeClasses;
  const enrollmentsForRole = activeEnrollments.filter(
    (e) =>
      classesForRole.some((c) => c.id === e.classId) &&
      (!studentScoped || e.studentId === s.selectedStudentId),
  );
  const studentIdsForRole = new Set(enrollmentsForRole.map((enrollment) => enrollment.studentId));
  const studentsForRole = studentScoped
    ? s.students.filter((student) => student.id === s.selectedStudentId)
    : s.role === "tutor"
      ? s.students.filter((student) => studentIdsForRole.has(student.id))
      : s.students;
  const obligationsForRole =
    s.role === "tutor"
      ? []
      : studentScoped
        ? s.obligations.filter((obligation) => obligation.studentId === s.selectedStudentId)
        : s.obligations;
  const paymentsForRole =
    s.role === "tutor"
      ? []
      : studentScoped
        ? s.payments.filter((payment) => payment.studentId === s.selectedStudentId)
        : s.payments;
  const attendanceForRole = studentScoped
    ? s.attendance.filter((record) => record.studentId === s.selectedStudentId)
    : s.role === "tutor"
      ? s.attendance.filter((record) => studentIdsForRole.has(record.studentId))
      : s.attendance;
  const resultsForRole = studentScoped
    ? s.results.filter((result) => result.studentId === s.selectedStudentId)
    : s.role === "tutor"
      ? s.results.filter((result) => studentIdsForRole.has(result.studentId))
      : s.results;

  const collected = obligationsForRole.reduce((sum, o) => sum + o.paidPaise, 0);
  const totalDue = obligationsForRole.reduce((sum, o) => sum + o.amountPaise, 0);
  const outstanding = Math.max(0, totalDue - collected);
  const collectionRate = totalDue ? Math.round((collected / totalDue) * 100) : 0;
  const averageResult = resultsForRole.length
    ? resultsForRole.reduce((sum, result) => sum + result.percentage, 0) / resultsForRole.length
    : 0;
  const monthlyPayments = buildMonthlyPayments(paymentsForRole);
  const enrolmentTrend = buildEnrolmentTrend(studentsForRole);
  const activeStudents = studentsForRole.filter((student) => student.status === "Active").length;
  const attendanceCounts = [
    {
      name: "Present",
      value: attendanceForRole.filter((record) => record.status === "Present").length,
      color: "var(--chart-blue)",
    },
    {
      name: "Late",
      value: attendanceForRole.filter((record) => record.status === "Late").length,
      color: "var(--chart-gold)",
    },
    {
      name: "Absent",
      value: attendanceForRole.filter((record) => record.status === "Absent").length,
      color: "var(--chart-blue-2)",
    },
    {
      name: "Excused",
      value: attendanceForRole.filter((record) => record.status === "Excused").length,
      color: "var(--chart-green)",
    },
  ];
  const classCounts = [
    { label: "Group classes", count: classesForRole.filter((c) => c.type === "Group").length },
    { label: "Individual", count: classesForRole.filter((c) => c.type === "Individual").length },
  ];
  const feeRing = `conic-gradient(var(--chart-blue) 0 ${collectionRate}%, var(--chart-gold) ${collectionRate}% 100%)`;
  const attendanceRing = (() => {
    let position = 0;
    const segments = attendanceCounts.map((entry) => {
      const start = position;
      position += attendanceForRole.length ? (entry.value / attendanceForRole.length) * 100 : 0;
      return `${entry.color} ${start}% ${position}%`;
    });
    return attendanceForRole.length
      ? `conic-gradient(${segments.join(",")})`
      : "var(--border)";
  })();

  const showFees = s.role !== "tutor";
  const roleTitle =
    s.role === "owner"
      ? "Good morning, Amit"
      : s.role === "tutor"
        ? "Good morning, Rahul"
        : s.role === "student"
          ? "Your learning overview"
          : "Family overview";
  const visiblePayments = [...paymentsForRole]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);
  const upcomingClasses = classesForRole
    .filter(
      (classRoom) =>
        !studentScoped || enrollmentsForRole.some((enrollment) => enrollment.classId === classRoom.id),
    )
    .slice(0, 4);

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <div className="eyebrow">
            <span className="status-dot" />
            {s.orgName.toUpperCase()}
          </div>
          <h1>{roleTitle}</h1>
          <p>Your tuition centre at a glance. Here&apos;s what&apos;s happening across your workspace.</p>
        </div>
        <div className="dashboard-heading-actions">
          <span className="period-chip">
            <CalendarDays size={14} /> December 2026
          </span>
          {s.role === "owner" && (
            <Link className="btn-primary" href="/students">
              <Users size={15} /> Add student
            </Link>
          )}
        </div>
      </div>

      <section
        className={`dashboard-top-grid stagger-grid ${showFees ? "" : "dashboard-no-fee"}`}
        aria-label="Overview metrics"
      >
        <article className="glass-panel glass-panel-interactive class-overview">
          <div className="panel-title-row">
            <div>
              <span className="panel-kicker">Learning</span>
              <h2>{studentScoped ? "My classes" : "Classes overview"}</h2>
            </div>
            {!studentScoped && (
              <Link href="/classes" className="panel-more" aria-label="View classes">
                •••
              </Link>
            )}
          </div>
          <div className="class-overview-metric">
            <strong>{studentScoped ? upcomingClasses.length : classesForRole.length}</strong>
            <span>{studentScoped ? "enrolled classes" : "active classes"}</span>
            <School size={19} />
          </div>
          <div className="class-type-row">
            {classCounts.map((item) => (
              <span key={item.label}>
                <i className={item.label === "Group classes" ? "dot-blue" : "dot-gold"} />
                {item.count} {item.label}
              </span>
            ))}
          </div>
          <div className="class-mini-list">
            {upcomingClasses.slice(0, 3).map((classRoom, index) => {
              const enrolled = enrollmentsForRole.filter((e) => e.classId === classRoom.id).length;
              return (
                <div className="mini-class-row" key={classRoom.id}>
                  <span className="class-index">0{index + 1}</span>
                  <span className="class-name">{classRoom.name}</span>
                  <span className="class-students">
                    {enrolled}/{classRoom.capacity}
                    <Users size={12} />
                  </span>
                </div>
              );
            })}
          </div>
          {studentScoped ? (
            <div className="panel-foot-link">
              {enrollmentsForRole.length} current enrolment{enrollmentsForRole.length === 1 ? "" : "s"}
            </div>
          ) : (
            <Link href={s.role === "owner" ? "/students" : "/classes"} className="panel-foot-link">
              {enrollmentsForRole.length} students enrolled <ArrowUpRight size={14} />
            </Link>
          )}
        </article>

        <article className="glass-panel glass-panel-interactive student-analytics">
          <div className="panel-title-row">
            <div>
              <span className="panel-kicker">Community</span>
              <h2>Student analytics</h2>
            </div>
            {s.role === "owner" && (
              <Link href="/students" className="panel-more" aria-label="View students">
                •••
              </Link>
            )}
          </div>
          <div className="analytics-total">
            <div>
              <span>{studentScoped ? "Student profile" : "Total students"}</span>
              <strong>{studentsForRole.length}</strong>
            </div>
            <span className="growth-tag">
              <ArrowUpRight size={13} />
              {activeStudents} active
            </span>
          </div>
          <div className="student-trend-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={enrolmentTrend} margin={{ top: 10, right: 14, left: 14, bottom: 0 }}>
                <defs>
                  <linearGradient id="enrolment-fill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-blue)" stopOpacity=".36" />
                    <stop offset="95%" stopColor="var(--chart-blue)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  padding={{ left: 6, right: 6 }}
                />
                <YAxis hide allowDecimals={false} domain={[0, (max: number) => Math.max(max + 1, 2)]} />
                <Tooltip
                  contentStyle={{
                    background: "var(--glass-tooltip)",
                    border: "1px solid var(--glass-border)",
                    borderRadius: 10,
                    color: "var(--text-primary)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="students"
                  name="New students"
                  stroke="var(--chart-blue)"
                  strokeWidth={2.5}
                  fill="url(#enrolment-fill)"
                  dot={{ r: 3, fill: "var(--chart-blue)", strokeWidth: 0 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="student-analytics-footer">
            <span>Average academic score</span>
            <strong>
              {averageResult.toFixed(0)}
              <small>%</small>
            </strong>
            <Link href="/examinations">
              View results <ArrowUpRight size={13} />
            </Link>
          </div>
        </article>

        {showFees && (
          <article className="glass-panel glass-panel-interactive fee-overview">
            <div className="panel-title-row">
              <div>
                <span className="panel-kicker">Finance</span>
                <h2>Fee collection</h2>
              </div>
              <Link href="/fees" className="panel-more" aria-label="View fees">
                •••
              </Link>
            </div>
            <div className="fee-progress-label">
              <span>{collectionRate}% collected</span>
              <span>of {currency(totalDue)}</span>
            </div>
            <strong className="fee-main-total">{currency(collected)}</strong>
            <div className="fee-donut-row">
              <div
                className="fee-donut"
                role="img"
                aria-label={`Fee collection ${collectionRate}%`}
                style={{ background: feeRing }}
              >
                <span className="donut-label">
                  <strong>{collectionRate}%</strong>
                  <small>collected</small>
                </span>
              </div>
              <div className="fee-legend">
                <span>
                  <i className="dot-blue" />
                  Collected
                  <strong>{currency(collected)}</strong>
                </span>
                <span>
                  <i className="dot-gold" />
                  Outstanding
                  <strong>{currency(outstanding)}</strong>
                </span>
              </div>
            </div>
            <Link href="/fees" className="panel-foot-link">
              Review fee statements <ArrowUpRight size={14} />
            </Link>
          </article>
        )}
      </section>

      <section
        className={`dashboard-middle-grid stagger-grid ${showFees ? "" : "dashboard-no-fee"}`}
      >
        {showFees && (
          <article className="glass-panel collection-chart-panel">
            <div className="panel-title-row">
              <div>
                <span className="panel-kicker">Cash Flow</span>
                <h2>Fee collection progress</h2>
                <p>Recorded payments by month</p>
              </div>
              <span className="chart-period">Last 6 active months</span>
            </div>
            <div className="collection-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyPayments} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "var(--text-tertiary)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(value) => `₹${Number(value) / 1000}k`}
                    width={52}
                  />
                  <Tooltip
                    formatter={(value) => [currency(Number(value) * 100), "Collected"]}
                    contentStyle={{
                      background: "var(--glass-tooltip)",
                      border: "1px solid var(--glass-border)",
                      borderRadius: 10,
                      color: "var(--text-primary)",
                    }}
                  />
                  <Bar
                    dataKey="amount"
                    name="Collected"
                    fill="var(--chart-blue)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-summary">
              <span>
                <i className="dot-blue" />
                Payments recorded
              </span>
              <strong>{currency(collected)}</strong>
              <span className="chart-summary-divider" />
              <span>Outstanding balance</span>
              <strong>{currency(outstanding)}</strong>
            </div>
          </article>
        )}

        <article className="glass-panel attendance-distribution">
          <div className="panel-title-row">
            <div>
              <span className="panel-kicker">Class Engagement</span>
              <h2>Attendance distribution</h2>
              <p>All recorded sessions</p>
            </div>
            <Link href="/attendance" className="panel-more" aria-label="View attendance">
              •••
            </Link>
          </div>
          <div className="attendance-chart-row">
            <div
              className="attendance-donut"
              role="img"
              aria-label={`Attendance: ${attendanceForRole.length} total records`}
              style={{ background: attendanceRing }}
            >
              <span className="attendance-total">{attendanceForRole.length}</span>
            </div>
            <div className="attendance-legend">
              {attendanceCounts.map((entry) => (
                <div key={entry.name}>
                  <span>
                    <i style={{ background: entry.color }} />
                    {entry.name}
                  </span>
                  <strong>{entry.value}</strong>
                </div>
              ))}
            </div>
          </div>
          <Link href="/attendance" className="panel-foot-link">
            Open attendance register <ArrowUpRight size={14} />
          </Link>
        </article>
      </section>

      <section
        className={`dashboard-bottom-grid stagger-grid ${s.role === "tutor" ? "dashboard-tutor" : ""}`}
      >
        <article className="glass-panel list-panel">
          <div className="panel-title-row">
            <div>
              <span className="panel-kicker">On the Timetable</span>
              <h2>Upcoming sessions</h2>
            </div>
            <Link href="/timetable" className="panel-more" aria-label="View timetable">
              •••
            </Link>
          </div>
          <div className="session-list">
            {upcomingClasses.map((classRoom, index) => {
              const tutor = s.tutors.find((item) => item.id === classRoom.tutorId);
              const days = classRoom.schedule.split("·")[0].trim();
              const time = classRoom.schedule.split("·")[1]?.trim() || "Time not set";
              return (
                <div className="session-row" key={classRoom.id}>
                  <span className={`session-date session-date-${index % 2}`}>
                    <small>{days.split(",")[0]}</small>
                    <strong>{classRoom.type === "Individual" ? "1:1" : "CLASS"}</strong>
                  </span>
                  <div className="session-info">
                    <strong>{classRoom.name}</strong>
                    <span>
                      {tutor?.name || "Tutor"} · {time} · {classRoom.room}
                    </span>
                  </div>
                  <span className="session-type">{classRoom.type}</span>
                </div>
              );
            })}
          </div>
          <Link href="/timetable" className="panel-foot-link">
            Open weekly timetable <ArrowUpRight size={14} />
          </Link>
        </article>

        {s.role !== "tutor" && (
          <article className="glass-panel list-panel payments-panel">
            <div className="panel-title-row">
              <div>
                <span className="panel-kicker">Latest Activity</span>
                <h2>Recent payments</h2>
              </div>
              <Link href="/fees" className="panel-more" aria-label="View payments">
                •••
              </Link>
            </div>
            <div className="payment-list">
              {visiblePayments.map((payment) => {
                const payer = s.students.find((item) => item.id === payment.studentId);
                return (
                  <div className="payment-row" key={payment.id}>
                    <span className="payment-avatar">{payer?.initials || "TD"}</span>
                    <div className="payment-info">
                      <strong>{payer?.name || "Student"}</strong>
                      <span>
                        {payment.method} · {payment.date}
                      </span>
                    </div>
                    <strong className="payment-amount">+{currency(payment.amountPaise)}</strong>
                  </div>
                );
              })}
            </div>
            <Link href="/fees" className="panel-foot-link">
              <IndianRupee size={13} /> Open fee management <ArrowUpRight size={14} />
            </Link>
          </article>
        )}

        <article className="glass-panel list-panel announcement-panel">
          <div className="panel-title-row">
            <div>
              <span className="panel-kicker">Updates</span>
              <h2>Recent announcements</h2>
            </div>
            <Link href="/announcements" className="panel-more" aria-label="View announcements">
              •••
            </Link>
          </div>
          <div className="notification-list">
            {staticAnnouncements.map((announcement, index) => (
              <div className="notification-row" key={announcement.id}>
                <span className={`notification-icon notification-icon-${index}`}>
                  <BookOpen size={15} />
                </span>
                <div className="notification-copy">
                  <strong>{announcement.title}</strong>
                  <span>
                    {announcement.audience} · {announcement.date}
                  </span>
                </div>
                <span className="notification-state" title={announcement.status} />
              </div>
            ))}
          </div>
          <Link href="/announcements" className="panel-foot-link">
            All announcements <ArrowUpRight size={14} />
          </Link>
        </article>
      </section>
    </div>
  );
}
