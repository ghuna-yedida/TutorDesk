"use client";

import { useState, type FormEvent } from "react";
import { CalendarDays, MapPin, Plus, School, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import {
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";
import { GlassModal } from "@/components/ui/GlassModal";

export default function Classes() {
  const s = useAppStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [enrolClassId, setEnrolClassId] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState(s.students[0]?.id || "");
  const [enrolError, setEnrolError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    subject: "Mathematics",
    tutorId: s.tutors[0]?.id || "T-001",
    type: "Group" as "Group" | "Individual",
    capacity: 12,
    feeRupees: 3000,
    schedule: "Mon, Wed · 4:00 PM",
    room: "Room 1",
  });

  const visibleClasses =
    s.role === "tutor" ? s.classes.filter((c) => c.tutorId === "T-001") : s.classes;

  const totalSeats = visibleClasses.reduce((sum, c) => sum + c.capacity, 0);
  const filledSeats = s.enrollments.filter(
    (e) => e.status === "Active" && visibleClasses.some((c) => c.id === e.classId),
  ).length;

  function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setCreateError("Please enter a class name.");
      return;
    }
    const capacity = form.type === "Individual" ? 1 : Math.max(1, Number(form.capacity) || 1);
    const feePaise = Math.max(100, Math.round((Number(form.feeRupees) || 0) * 100));

    s.addClass({
      id: `CLS-${Date.now()}`,
      name: form.name.trim(),
      subject: form.subject.trim() || "General",
      tutorId: form.tutorId,
      type: form.type,
      capacity,
      feePaise,
      status: "Active",
      schedule: form.schedule.trim() || "Mon, Wed · 4:00 PM",
      room: form.room.trim() || "Room 1",
    });
    toast.success(`Created class "${form.name.trim()}"`);
    setForm({
      name: "",
      subject: "Mathematics",
      tutorId: s.tutors[0]?.id || "T-001",
      type: "Group",
      capacity: 12,
      feeRupees: 3000,
      schedule: "Mon, Wed · 4:00 PM",
      room: "Room 1",
    });
    setCreateError(null);
    setCreateOpen(false);
  }

  function handleEnrol(event: FormEvent) {
    event.preventDefault();
    if (!enrolClassId || !selectedStudent) return;
    const error = s.enrolStudent(selectedStudent, enrolClassId);
    if (error) {
      setEnrolError(error);
      return;
    }
    const studentName = s.students.find((x) => x.id === selectedStudent)?.name || "Student";
    const className = s.classes.find((x) => x.id === enrolClassId)?.name || "class";
    toast.success(`Enrolled ${studentName} in ${className}`);
    setEnrolError(null);
    setEnrolClassId(null);
  }

  const enrolTargetClass = s.classes.find((c) => c.id === enrolClassId);

  return (
    <div>
      <PageHeader
        eyebrow="Academics"
        title="Classes"
        description="Individual and group learning spaces, schedules, capacity, and enrolments."
        actions={
          <button type="button" className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus size={16} /> Create class
          </button>
        }
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Active Classes"
          value={visibleClasses.length}
          meta={`${visibleClasses.filter((c) => c.type === "Group").length} group · ${visibleClasses.filter((c) => c.type === "Individual").length} individual`}
          icon={<School size={17} />}
          tone="blue"
        />
        <GlassStatCard
          kicker="Seats Filled"
          value={`${filledSeats} / ${totalSeats}`}
          meta={totalSeats ? `${Math.round((filledSeats / totalSeats) * 100)}% occupancy` : "No capacity set"}
          icon={<Users size={17} />}
          tone="gold"
        />
      </div>

      {visibleClasses.length > 0 ? (
        <div className="card-grid-3 stagger-grid">
          {visibleClasses.map((room) => {
            const tutor = s.tutors.find((t) => t.id === room.tutorId);
            const enrolled = s.enrollments.filter(
              (e) => e.classId === room.id && e.status === "Active",
            ).length;
            const fillPct = Math.min(100, Math.round((enrolled / Math.max(1, room.capacity)) * 100));
            return (
              <GlassCard key={room.id} hover className="class-card">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                  <span className="badge info">{room.subject}</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <span className="badge">{room.type}</span>
                    <span className="badge success">{room.status}</span>
                  </div>
                </div>

                <h3 style={{ margin: "14px 0 4px", fontSize: 17 }}>{room.name}</h3>
                <div className="cell-sub" style={{ fontSize: 12.5 }}>
                  {tutor?.name || "Unassigned tutor"}
                </div>

                <div style={{ display: "grid", gap: 5, marginTop: 12, fontSize: 12, color: "var(--text-tertiary)" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <CalendarDays size={13} style={{ color: "var(--chart-gold)" }} />
                    {room.schedule}
                  </span>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <MapPin size={13} style={{ color: "var(--chart-blue)" }} />
                    {room.room}
                  </span>
                </div>

                <div style={{ marginTop: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      marginBottom: 6,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <Users size={13} />
                      {enrolled}/{room.capacity} students
                    </span>
                    <strong className="num">
                      ₹{(room.feePaise / 100).toLocaleString("en-IN")}/mo
                    </strong>
                  </div>
                  <div className="progress-track" aria-label={`Capacity ${fillPct}% full`}>
                    <div className="progress-fill" style={{ width: `${fillPct}%` }} />
                  </div>
                </div>

                <div style={{ borderTop: "1px solid var(--border)", marginTop: 14, paddingTop: 12 }}>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    style={{ width: "100%" }}
                    onClick={() => {
                      setEnrolClassId(room.id);
                      setEnrolError(null);
                    }}
                  >
                    <UserPlus size={14} /> Enrol student
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <GlassCard>
          <EmptyState
            icon={<School size={22} />}
            title="No classes yet"
            description="Create your first group or individual learning class to start enrolling students."
            action={
              <button type="button" className="btn-primary" onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Create class
              </button>
            }
          />
        </GlassCard>
      )}

      <GlassModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setCreateError(null);
        }}
        title="Create class"
        description="Configure schedule, tutor, capacity, and monthly fee."
        footer={
          <>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setCreateOpen(false);
                setCreateError(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" form="create-class-form" className="btn-primary">
              Create
            </button>
          </>
        }
      >
        <form id="create-class-form" className="form-grid" onSubmit={handleCreate} noValidate>
          <div>
            <label className="field-label" htmlFor="cls-name">
              Class name *
            </label>
            <input
              id="cls-name"
              className="field"
              placeholder="Class name"
              value={form.name}
              onChange={(event) => {
                setForm({ ...form, name: event.target.value });
                if (createError) setCreateError(null);
              }}
            />
            {createError && <p className="field-error">{createError}</p>}
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="cls-subject">
                Subject
              </label>
              <input
                id="cls-subject"
                className="field"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cls-tutor">
                Tutor
              </label>
              <select
                id="cls-tutor"
                className="field"
                value={form.tutorId}
                onChange={(event) => setForm({ ...form, tutorId: event.target.value })}
              >
                {s.tutors.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="cls-type">
                Class type
              </label>
              <select
                id="cls-type"
                className="field"
                value={form.type}
                onChange={(event) =>
                  setForm({ ...form, type: event.target.value as "Group" | "Individual" })
                }
              >
                <option value="Group">Group</option>
                <option value="Individual">Individual (1:1)</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="cls-cap">
                Capacity
              </label>
              <input
                id="cls-cap"
                type="number"
                min={1}
                disabled={form.type === "Individual"}
                className="field"
                value={form.type === "Individual" ? 1 : form.capacity}
                onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="cls-fee">
                Monthly fee (₹)
              </label>
              <input
                id="cls-fee"
                type="number"
                min={1}
                className="field"
                value={form.feeRupees}
                onChange={(event) => setForm({ ...form, feeRupees: Number(event.target.value) })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="cls-room">
                Room
              </label>
              <input
                id="cls-room"
                className="field"
                value={form.room}
                onChange={(event) => setForm({ ...form, room: event.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="cls-schedule">
              Schedule
            </label>
            <input
              id="cls-schedule"
              className="field"
              placeholder="e.g. Mon, Wed, Fri · 4:00 PM"
              value={form.schedule}
              onChange={(event) => setForm({ ...form, schedule: event.target.value })}
            />
          </div>
        </form>
      </GlassModal>

      <GlassModal
        open={Boolean(enrolClassId)}
        onClose={() => {
          setEnrolClassId(null);
          setEnrolError(null);
        }}
        title={`Enrol student in ${enrolTargetClass?.name ?? "class"}`}
        description="Enforces active-student, duplicate-enrolment, and capacity rules automatically."
        footer={
          <>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setEnrolClassId(null);
                setEnrolError(null);
              }}
            >
              Cancel
            </button>
            <button type="submit" form="enrol-form" className="btn-primary">
              Confirm enrolment
            </button>
          </>
        }
      >
        <form id="enrol-form" className="form-grid" onSubmit={handleEnrol}>
          <div>
            <label className="field-label" htmlFor="enrol-student">
              Select student
            </label>
            <select
              id="enrol-student"
              className="field"
              value={selectedStudent}
              onChange={(event) => {
                setSelectedStudent(event.target.value);
                setEnrolError(null);
              }}
            >
              {s.students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} ({student.status})
                </option>
              ))}
            </select>
            {enrolError && <p className="field-error">{enrolError}</p>}
          </div>
        </form>
      </GlassModal>
    </div>
  );
}
