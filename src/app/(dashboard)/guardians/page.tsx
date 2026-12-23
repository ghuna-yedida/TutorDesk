"use client";

import { useState } from "react";
import { Mail, Phone, Search, UserRound, Users } from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import {
  AvatarChip,
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";

export default function Guardians() {
  const s = useAppStore();
  const [query, setQuery] = useState("");
  const [relation, setRelation] = useState<"All" | "Mother" | "Father">("All");

  const filtered = s.guardians.filter((guardian) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      guardian.name.toLowerCase().includes(q) ||
      guardian.email.toLowerCase().includes(q) ||
      guardian.phone.toLowerCase().includes(q);
    const matchesRelation = relation === "All" || guardian.relationship === relation;
    return matchesQuery && matchesRelation;
  });

  const totalLinks = s.guardians.reduce((sum, g) => sum + g.studentIds.length, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Families"
        title="Guardians"
        description="Parent relationships, contact details, and linked student accounts."
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Guardians"
          value={s.guardians.length}
          meta="Registered family contacts"
          icon={<UserRound size={17} />}
          tone="gold"
        />
        <GlassStatCard
          kicker="Linked Students"
          value={totalLinks}
          meta="Active guardian-student links"
          icon={<Users size={17} />}
          tone="blue"
        />
      </div>

      <GlassCard>
        <div className="toolbar">
          <div className="search-field-wrap">
            <Search size={15} className="search-field-icon" />
            <input
              className="field"
              aria-label="Search guardians"
              placeholder="Search guardians by name, phone or email…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            className="field filter-select"
            aria-label="Filter by relationship"
            value={relation}
            onChange={(event) => setRelation(event.target.value as "All" | "Mother" | "Father")}
          >
            <option value="All">All relationships</option>
            <option value="Mother">Mother</option>
            <option value="Father">Father</option>
          </select>
          <span className="badge">{filtered.length} families</span>
        </div>

        {filtered.length > 0 ? (
          <div className="card-grid-3 stagger-grid">
            {filtered.map((guardian, index) => {
              const linkedNames = guardian.studentIds
                .map((id) => s.students.find((student) => student.id === id)?.name)
                .filter(Boolean);
              const initials = guardian.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2);
              return (
                <article
                  key={guardian.id}
                  className="glass-panel glass-panel-interactive"
                  style={{ display: "grid", gap: 12 }}
                >
                  <div className="cell-primary">
                    <AvatarChip
                      initials={initials}
                      size="lg"
                      tone={index % 2 === 0 ? "gold" : "blue"}
                    />
                    <div style={{ minWidth: 0 }}>
                      <strong className="cell-title">{guardian.name}</strong>
                      <span className="badge info" style={{ marginTop: 4 }}>
                        {guardian.relationship}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid var(--border)",
                      paddingTop: 11,
                      display: "grid",
                      gap: 6,
                      fontSize: 12.5,
                      color: "var(--text-secondary)",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <Phone size={13} style={{ color: "var(--text-accent)" }} />
                      {guardian.phone}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <Mail size={13} style={{ color: "var(--chart-blue)" }} />
                      {guardian.email}
                    </span>
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid var(--border)",
                      paddingTop: 10,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 6,
                      alignItems: "center",
                    }}
                  >
                    <span className="badge">{guardian.studentIds.length} linked student(s)</span>
                    {linkedNames.map((name) => (
                      <span key={name} className="badge success">
                        {name}
                      </span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<UserRound size={22} />}
            title="No matching guardians"
            description="Adjust your search query or relationship filter."
          />
        )}
      </GlassCard>
    </div>
  );
}
