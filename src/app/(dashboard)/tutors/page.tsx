"use client";

import { useState } from "react";
import { GraduationCap, Mail, Phone, School, Search } from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import {
  AvatarChip,
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";

export default function Tutors() {
  const s = useAppStore();
  const [query, setQuery] = useState("");

  const filtered = s.tutors.filter((tutor) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      tutor.name.toLowerCase().includes(q) ||
      tutor.email.toLowerCase().includes(q) ||
      tutor.subjects.some((sub) => sub.toLowerCase().includes(q))
    );
  });

  const activeTutors = s.tutors.filter((t) => t.status === "Active").length;

  return (
    <div>
      <PageHeader
        eyebrow="Faculty"
        title="Tutors"
        description="Teaching team, subject coverage, contact info, and class workload."
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Faculty"
          value={s.tutors.length}
          meta={`${activeTutors} active educators`}
          icon={<GraduationCap size={17} />}
          tone="gold"
        />
        <GlassStatCard
          kicker="Classes Covered"
          value={s.classes.length}
          meta="Across active subjects"
          icon={<School size={17} />}
          tone="blue"
        />
      </div>

      <GlassCard>
        <div className="toolbar">
          <div className="search-field-wrap">
            <Search size={15} className="search-field-icon" />
            <input
              className="field"
              aria-label="Search tutors"
              placeholder="Search by name, email or subject…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <span className="badge">{filtered.length} tutors</span>
        </div>

        {filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Tutor</th>
                  <th>Subjects</th>
                  <th>Assigned Classes</th>
                  <th>Contact</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tutor, index) => {
                  const assignedClasses = s.classes.filter((c) => c.tutorId === tutor.id);
                  const initials = tutor.name
                    .replace(/^Dr\.\s*/i, "")
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2);
                  return (
                    <tr key={tutor.id}>
                      <td>
                        <div className="cell-primary">
                          <AvatarChip
                            initials={initials}
                            tone={index % 2 === 0 ? "gold" : "indigo"}
                          />
                          <div>
                            <span className="cell-title">{tutor.name}</span>
                            <span className="cell-sub">{tutor.id}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {tutor.subjects.map((subject) => (
                            <span key={subject} className="badge info">
                              {subject}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <strong className="num">{assignedClasses.length}</strong>
                        <span className="cell-sub">
                          {assignedClasses.length
                            ? assignedClasses.map((c) => c.name).join(", ")
                            : "No classes assigned"}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}
                        >
                          <Phone size={12} style={{ color: "var(--text-accent)" }} />
                          {tutor.phone}
                        </span>
                        <span
                          className="cell-sub"
                          style={{ display: "flex", alignItems: "center", gap: 6 }}
                        >
                          <Mail size={12} style={{ color: "var(--chart-blue)" }} />
                          {tutor.email}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${tutor.status === "Active" ? "success" : "warning"}`}
                        >
                          {tutor.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<GraduationCap size={22} />}
            title="No matching tutors"
            description="Try searching by another name or subject."
          />
        )}
      </GlassCard>
    </div>
  );
}
