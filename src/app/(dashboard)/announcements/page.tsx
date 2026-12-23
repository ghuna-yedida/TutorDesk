"use client";

import { useState } from "react";
import { CalendarDays, Megaphone } from "lucide-react";
import { staticAnnouncements } from "@/data/announcements";
import { GlassCard, PageHeader } from "@/components/ui/GlassPrimitives";

export default function Announcements() {
  const [audience, setAudience] = useState<string>("All");
  const audiences = ["All", "All families", "Students & parents", "Guardians"];
  const visible =
    audience === "All"
      ? staticAnnouncements
      : staticAnnouncements.filter((item) => item.audience === audience);

  return (
    <div>
      <PageHeader
        eyebrow="Updates"
        title="Announcements"
        description="Important notices and term updates across BrightPath Learning Centre."
        actions={
          <div className="tab-strip" role="tablist" aria-label="Filter announcements">
            {audiences.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={audience === item}
                className={`tab-btn ${audience === item ? "active" : ""}`}
                onClick={() => setAudience(item)}
              >
                {item}
              </button>
            ))}
          </div>
        }
      />

      <div style={{ display: "grid", gap: 12 }} className="stagger-grid">
        {visible.map((item) => {
          const iconTone =
            item.tone === "gold"
              ? "stat-icon-gold"
              : item.tone === "indigo"
                ? "stat-icon-indigo"
                : "stat-icon-blue";
          return (
            <GlassCard key={item.id} hover>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
                <span
                  className={`stat-icon ${iconTone}`}
                  style={{ width: 44, height: 44, borderRadius: 13 }}
                >
                  <Megaphone size={19} />
                </span>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <strong style={{ fontSize: 15.5 }}>{item.title}</strong>
                    <span className="badge success">{item.status}</span>
                    <span className="badge info">{item.audience}</span>
                  </div>
                  <p style={{ fontSize: 13.5, margin: "7px 0 0", color: "var(--text-secondary)" }}>
                    {item.body}
                  </p>
                </div>
                <span
                  className="badge"
                  style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                >
                  <CalendarDays size={12} /> {item.date}
                </span>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
