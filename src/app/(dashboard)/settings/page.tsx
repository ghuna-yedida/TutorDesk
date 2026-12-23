"use client";

import { useState, type FormEvent } from "react";
import { Building2, Moon, RotateCcw, Save, ShieldAlert, Sun } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import { useTheme } from "@/components/ThemeProvider";
import { GlassCard, PageHeader } from "@/components/ui/GlassPrimitives";
import { GlassModal } from "@/components/ui/GlassModal";

export default function Settings() {
  const s = useAppStore();
  const { theme, toggleTheme } = useTheme();
  const [confirm, setConfirm] = useState(false);
  const [orgName, setOrgName] = useState(s.orgName);
  const [orgAddress, setOrgAddress] = useState(s.orgAddress);

  function handleSaveOrg(event: FormEvent) {
    event.preventDefault();
    s.updateOrgSettings(orgName, orgAddress);
    toast.success("Organisation details saved locally");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Organisation profile, visual appearance, and demonstration workspace controls."
      />

      <div className="card-grid-2 stagger-grid">
        <GlassCard>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <span className="stat-icon stat-icon-gold">
              <Building2 size={17} />
            </span>
            <div>
              <h2 style={{ margin: 0 }}>Organisation</h2>
              <p className="cell-sub" style={{ margin: 0 }}>
                Saved to local browser storage
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveOrg} className="form-grid">
            <div>
              <label className="field-label" htmlFor="org-name">
                Organisation name
              </label>
              <input
                id="org-name"
                className="field"
                value={orgName}
                onChange={(event) => setOrgName(event.target.value)}
              />
            </div>

            <div>
              <label className="field-label" htmlFor="org-address">
                Address
              </label>
              <input
                id="org-address"
                className="field"
                value={orgAddress}
                onChange={(event) => setOrgAddress(event.target.value)}
              />
            </div>

            <div>
              <button type="submit" className="btn-primary">
                <Save size={15} /> Save organisation details
              </button>
            </div>
          </form>
        </GlassCard>

        <GlassCard style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span className="stat-icon stat-icon-blue">
                {theme === "dark" ? <Moon size={17} /> : <Sun size={17} />}
              </span>
              <div>
                <h2 style={{ margin: 0 }}>Appearance</h2>
                <p className="cell-sub" style={{ margin: 0 }}>
                  Current theme: <strong style={{ textTransform: "capitalize" }}>{theme}</strong>
                </p>
              </div>
            </div>
            <button type="button" className="btn-secondary" onClick={toggleTheme}>
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              Switch to {theme === "dark" ? "light" : "dark"} theme
            </button>
          </div>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <ShieldAlert size={16} style={{ color: "var(--danger)" }} />
              <h3 style={{ margin: 0, fontSize: 15 }}>Demo environment</h3>
            </div>
            <p style={{ fontSize: 13, margin: "0 0 12px", color: "var(--text-tertiary)", lineHeight: 1.6 }}>
              All data is stored locally in this browser. No real server authentication, payments,
              or cloud uploads occur. Credentials are documented in{" "}
              <code>docs/DEMO_CREDENTIALS.md</code>.
            </p>
            <button type="button" className="btn-danger" onClick={() => setConfirm(true)}>
              <RotateCcw size={15} /> Reset demo data
            </button>
          </div>
        </GlassCard>
      </div>

      <GlassModal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset TutorDesk demo?"
        description="This replaces all local edits with the original synthetic seed dataset."
        maxWidth={430}
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setConfirm(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                s.resetDemo();
                setOrgName("BrightPath Learning Centre");
                setOrgAddress("Indiranagar, Bengaluru, Karnataka");
                setConfirm(false);
                toast.success("Demo workspace restored to original seed data");
              }}
            >
              Reset demo
            </button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)" }}>
          Added students, recorded payments, homework updates, and organisation edits will be
          restored to the default demo state.
        </p>
      </GlassModal>
    </div>
  );
}
