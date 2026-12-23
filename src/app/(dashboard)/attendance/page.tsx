"use client";

import { useState } from "react";
import { CheckCircle2, ClipboardCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import { attendancePercentage } from "@/lib/business-rules";
import {
  AvatarChip,
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";

const STATUSES = ["Present", "Absent", "Late", "Excused"] as const;

export default function Attendance() {
  const s = useAppStore();
  const visibleClasses =
    s.role === "tutor" ? s.classes.filter((c) => c.tutorId === "T-001") : s.classes;
  const [classId, setClassId] = useState(visibleClasses[0]?.id || s.classes[0]?.id || "");
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, (typeof STATUSES)[number]>>({});

  // Read-only view for Student & Parent roles
  if (s.role === "student" || s.role === "parent") {
    const records = s.attendance.filter((a) => a.studentId === s.selectedStudentId);
    const pct = attendancePercentage(records);
    const student = s.students.find((x) => x.id === s.selectedStudentId);

    return (
      <div>
        <PageHeader
          eyebrow="Attendance"
          title={s.role === "parent" ? "Child's attendance" : "My attendance"}
          description={`Session-by-session attendance history for ${student?.name || "student"}.`}
        />

        <div className="stat-grid stagger-grid">
          <GlassStatCard
            kicker="Attendance Rate"
            value={`${pct}%`}
            meta="Present sessions out of total recorded"
            icon={<ClipboardCheck size={17} />}
            tone="green"
          />
          <GlassStatCard
            kicker="Recorded Sessions"
            value={records.length}
            meta={`${records.filter((r) => r.status === "Absent").length} absent · ${records.filter((r) => r.status === "Late").length} late`}
            icon={<CheckCircle2 size={17} />}
            tone="blue"
          />
        </div>

        <GlassCard>
          {records.length > 0 ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Session</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {records.slice(0, 20).map((record) => (
                    <tr key={record.id}>
                      <td className="num">{record.date}</td>
                      <td>{record.sessionId}</td>
                      <td>
                        <span
                          className={`badge ${
                            record.status === "Present"
                              ? "success"
                              : record.status === "Absent"
                                ? "danger"
                                : "warning"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<ClipboardCheck size={22} />}
              title="No attendance recorded yet"
              description="Attendance entries will appear once your tutor marks a class session."
            />
          )}
        </GlassCard>
      </div>
    );
  }

  const activeClassId = visibleClasses.some((c) => c.id === classId)
    ? classId
    : visibleClasses[0]?.id || "";

  const enrolledStudents = s.enrollments
    .filter((e) => e.classId === activeClassId && e.status === "Active")
    .map((e) => s.students.find((x) => x.id === e.studentId))
    .filter((student): student is NonNullable<typeof student> => Boolean(student));

  const overallPct = attendancePercentage(s.attendance);

  function save() {
    if (!activeClassId || enrolledStudents.length === 0) return;
    s.saveAttendance(
      `SES-${activeClassId}-LIVE`,
      enrolledStudents.map((student) => ({
        studentId: student.id,
        status: statuses[student.id] || "Present",
      })),
    );
    setSavedMessage("Attendance saved");
    toast.success("Attendance saved for this session");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Register"
        title="Attendance"
        description="Mark session attendance with automatic duplicate-record replacement."
        actions={
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {savedMessage && (
              <span className="badge success">
                <CheckCircle2 size={13} /> {savedMessage}
              </span>
            )}
            <button
              type="button"
              className="btn-primary"
              disabled={enrolledStudents.length === 0}
              onClick={save}
            >
              Save attendance
            </button>
          </div>
        }
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Overall Rate"
          value={`${overallPct}%`}
          meta="Across all recorded sessions"
          icon={<ClipboardCheck size={17} />}
          tone="green"
        />
        <GlassStatCard
          kicker="In Selected Class"
          value={enrolledStudents.length}
          meta="Students ready to mark"
          icon={<Users size={17} />}
          tone="blue"
        />
      </div>

      <GlassCard>
        <div className="toolbar">
          <div style={{ minWidth: 240, maxWidth: 340, flex: 1 }}>
            <label className="field-label" htmlFor="attendance-class">
              Class session
            </label>
            <select
              id="attendance-class"
              className="field"
              value={activeClassId}
              onChange={(event) => {
                setClassId(event.target.value);
                setSavedMessage(null);
              }}
            >
              {visibleClasses.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {enrolledStudents.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  {STATUSES.map((st) => (
                    <th key={st}>{st}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enrolledStudents.map((student) => {
                  const currentStatus = statuses[student.id] || "Present";
                  return (
                    <tr key={student.id}>
                      <td>
                        <div className="cell-primary">
                          <AvatarChip initials={student.initials} size="sm" />
                          <span className="cell-title">{student.name}</span>
                        </div>
                      </td>
                      {STATUSES.map((st) => (
                        <td key={st}>
                          <label className={`radio-pill ${currentStatus === st ? "selected" : ""}`}>
                            <input
                              aria-label={`${student.name} ${st}`}
                              type="radio"
                              name={student.id}
                              checked={currentStatus === st}
                              onChange={() => {
                                setStatuses((prev) => ({ ...prev, [student.id]: st }));
                                setSavedMessage(null);
                              }}
                            />
                            {st}
                          </label>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<Users size={22} />}
            title="No students enrolled in this class"
            description="Enrol students from the Classes page to start marking attendance."
          />
        )}
      </GlassCard>
    </div>
  );
}
