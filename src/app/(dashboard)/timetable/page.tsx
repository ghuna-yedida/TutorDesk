"use client";

import { useState } from "react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import { EmptyState, GlassCard, PageHeader } from "@/components/ui/GlassPrimitives";

const DAYS = [
  { key: "Mon", dateNum: 21 },
  { key: "Tue", dateNum: 22 },
  { key: "Wed", dateNum: 23 },
  { key: "Thu", dateNum: 24 },
  { key: "Fri", dateNum: 25 },
  { key: "Sat", dateNum: 26 },
] as const;

export default function Timetable() {
  const s = useAppStore();
  const [mobileDay, setMobileDay] = useState<string>("Mon");

  const studentScoped = s.role === "student" || s.role === "parent";
  const studentClassIds = new Set(
    s.enrollments
      .filter((e) => e.studentId === s.selectedStudentId && e.status === "Active")
      .map((e) => e.classId),
  );

  const visibleClasses = s.classes.filter((room) => {
    if (s.role === "tutor") return room.tutorId === "T-001";
    if (studentScoped) return studentClassIds.has(room.id);
    return true;
  });

  function classesForDay(day: string) {
    return visibleClasses.filter((room) => {
      const daysPart = room.schedule.split("·")[0] || "";
      return daysPart.toLowerCase().includes(day.toLowerCase());
    });
  }

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Timetable"
        description={
          studentScoped
            ? "Your weekly enrolled class schedule."
            : "Weekly class sessions parsed directly from active class schedules."
        }
        actions={
          <span className="period-chip">
            <CalendarDays size={14} /> Dec 21 – 26, 2026
          </span>
        }
      />

      {/* Mobile Day Tabs */}
      <div className="mobile-day-picker">
        <div className="tab-strip" role="tablist" aria-label="Select day">
          {DAYS.map((day) => (
            <button
              key={day.key}
              type="button"
              role="tab"
              aria-selected={mobileDay === day.key}
              className={`tab-btn ${mobileDay === day.key ? "active" : ""}`}
              onClick={() => setMobileDay(day.key)}
            >
              {day.key}
            </button>
          ))}
        </div>

        <GlassCard className="mt-3" >
          <div style={{ display: "grid", gap: 10 }}>
            <div className="timetable-col-head">
              {mobileDay} <span>Dec {DAYS.find((d) => d.key === mobileDay)?.dateNum}</span>
            </div>
            {classesForDay(mobileDay).length > 0 ? (
              classesForDay(mobileDay).map((room) => {
                const tutor = s.tutors.find((t) => t.id === room.tutorId);
                const time = room.schedule.split("·")[1]?.trim() || "Time not set";
                return (
                  <div key={room.id} className="session-card">
                    <strong>{room.name}</strong>
                    <span>
                      <Clock size={12} /> {time}
                    </span>
                    <span>
                      <MapPin size={12} /> {room.room} · {tutor?.name || "Tutor"}
                    </span>
                  </div>
                );
              })
            ) : (
              <EmptyState
                icon={<CalendarDays size={20} />}
                title="No classes scheduled"
                description={`Nothing is scheduled for ${mobileDay}.`}
              />
            )}
          </div>
        </GlassCard>
      </div>

      {/* Desktop 6-Column Grid */}
      <GlassCard className="timetable-desktop">
        <div className="table-wrap">
          <div className="timetable-grid">
            {DAYS.map((day) => {
              const items = classesForDay(day.key);
              return (
                <section key={day.key} className="timetable-col">
                  <div className="timetable-col-head">
                    {day.key} <span>Dec {day.dateNum}</span>
                  </div>
                  {items.length > 0 ? (
                    items.map((room) => {
                      const tutor = s.tutors.find((t) => t.id === room.tutorId);
                      const time = room.schedule.split("·")[1]?.trim() || "Time not set";
                      return (
                        <div key={`${day.key}-${room.id}`} className="session-card">
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 6 }}>
                            <span className="badge info" style={{ padding: "2px 7px", fontSize: 10 }}>
                              {room.subject}
                            </span>
                          </div>
                          <strong>{room.name}</strong>
                          <span>
                            <Clock size={11} /> {time}
                          </span>
                          <span>
                            <MapPin size={11} /> {room.room}
                          </span>
                          <span>{tutor?.name || "Tutor"}</span>
                        </div>
                      );
                    })
                  ) : (
                    <div
                      style={{
                        color: "var(--text-muted)",
                        fontSize: 11.5,
                        padding: "16px 4px",
                        textAlign: "center",
                      }}
                    >
                      No sessions
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
