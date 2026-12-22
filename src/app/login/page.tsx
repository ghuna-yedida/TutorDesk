"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "@/stores/app-store";
import { GraduationCap, ShieldCheck, UserRound, Users } from "lucide-react";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";

const roles = [
  { role: "owner" as const, title: "Continue as Owner", sub: "Full organisation access", icon: ShieldCheck },
  { role: "tutor" as const, title: "Continue as Tutor", sub: "Classes, attendance and homework", icon: GraduationCap },
  { role: "student" as const, title: "Continue as Student", sub: "Learning and academic progress", icon: UserRound },
  { role: "parent" as const, title: "Continue as Parent", sub: "Your child's complete journey", icon: Users },
];

export default function Login() {
  const setRole = useAppStore((state) => state.setRole);
  const router = useRouter();
  const {theme,toggleTheme}=useTheme();

  return (
    <main className="login-page">
      <div className="login-theme-toggle"><ThemeToggle theme={theme} onToggle={toggleTheme}/></div>
      <section className="login-hero" style={{ background: "#171B2C", padding: "6vw", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: "#6D5DFB", display: "grid", placeItems: "center", fontWeight: 900 }}>T</div>
          <b style={{ fontSize: 20 }}>TutorDesk</b>
        </div>
        <div>
          <div style={{ fontSize: 12, letterSpacing: 2, color: "#9B96FF", fontWeight: 800 }}>THE COMPLETE TUITION OS</div>
          <h1 style={{ fontSize: 48, lineHeight: 1.08, maxWidth: 520, margin: "16px 0" }}>Teach smarter.<br />Manage better.</h1>
          <p style={{ color: "#B8BBC8", maxWidth: 460, fontSize: 18, lineHeight: 1.6 }}>A thoughtfully connected workspace for students, tutors and families.</p>
        </div>
        <div style={{ fontSize: 12, color: "#777B8D" }}>DEMO ENVIRONMENT · Local browser data</div>
      </section>
      <section style={{ display: "grid", placeItems: "center", padding: 40 }}>
        <div style={{ width: "100%", maxWidth: 440 }}>
          <div style={{ fontSize: 12, color: "#A16A13", background: "#FFF4D9", border: "1px solid #FFE3A5", display: "inline-block", borderRadius: 999, padding: "7px 10px", fontWeight: 800 }}>DEMO ENVIRONMENT</div>
          <h2 style={{ fontSize: 32, margin: "18px 0 6px" }}>Choose a demo role</h2>
          <p style={{ color: "#77758A", margin: "0 0 24px" }}>Explore TutorDesk as a different member.</p>
          <div style={{ display: "grid", gap: 10 }}>
            {roles.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.role}
                  onClick={() => { setRole(item.role); router.push("/dashboard"); }}
                  style={{ display: "flex", alignItems: "center", gap: 14, width: "100%", border: "1px solid #e6e4ef", background: "white", borderRadius: 14, padding: 14, textAlign: "left", color: "#171B2C" }}
                >
                  <div style={{ width: 42, height: 42, borderRadius: 11, background: "#F1EFFF", color: "#6D5DFB", display: "grid", placeItems: "center" }}>
                    <Icon size={21} />
                  </div>
                  <div>
                    <b style={{ display: "block" }}>{item.title}</b>
                    <span style={{ fontSize: 12, color: "#77758A" }}>{item.sub}</span>
                  </div>
                  <span style={{ marginLeft: "auto", color: "#aaa7b7" }}>›</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
