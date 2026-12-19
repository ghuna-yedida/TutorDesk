"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore } from "@/stores/app-store";
import { ArrowRight, GraduationCap, Moon, ShieldCheck, Sun, UserRound, Users } from "lucide-react";

const roles = [
  { role: "owner" as const, title: "Continue as Owner", sub: "Full organisation access", icon: ShieldCheck },
  { role: "tutor" as const, title: "Continue as Tutor", sub: "Classes, attendance and homework", icon: GraduationCap },
  { role: "student" as const, title: "Continue as Student", sub: "Learning and academic progress", icon: UserRound },
  { role: "parent" as const, title: "Continue as Parent", sub: "Your child's complete journey", icon: Users },
];

export default function Login() {
  const setRole = useAppStore((state) => state.setRole);
  const router = useRouter();
  const [theme,setTheme]=useState<"light"|"dark">("light");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function toggleTheme(){const next=theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem("tutordesk-theme",next);setTheme(next)}

  return (
    <main className="login-shell">
      <section className="login-story">
        <div className="login-brand">
          <div className="login-mark">T</div>
          <b style={{ fontSize: 20 }}>TutorDesk</b>
        </div>
        <div>
          <div className="login-eyebrow">THE COMPLETE TUITION OS</div>
          <h1>Teach smarter.<br />Manage better.</h1>
          <p>A thoughtfully connected workspace for students, tutors and families.</p>
        </div>
        <div className="login-foot">DEMO ENVIRONMENT · Local browser data</div>
      </section>
      <style>{`
        .login-shell{min-height:100vh;display:grid;grid-template-columns:minmax(380px,1fr) minmax(480px,1fr);background:var(--surface)}
        .login-story{min-height:100vh;background:var(--deep-navy);color:var(--pearl-white,#f5f6f8);padding:48px 6vw;display:flex;flex-direction:column;justify-content:space-between;border-right:1px solid rgba(198,161,91,.12)}
        [data-theme="dark"] .login-story{background:var(--deep-navy)}
        .login-brand{display:flex;align-items:center;gap:10}.login-mark{width:38px;height:38px;border-radius:11px;background:var(--gold);color:var(--deep-navy);display:grid;place-items:center;font-weight:900}.login-brand b{font-size:20}
        .login-eyebrow{font-size:11px;letter-spacing:.18em;color:var(--gold-soft);font-weight:850}.login-story h1{font-size:54px;line-height:1.06;max-width:520px;margin:16px 0;letter-spacing:-.045em}.login-story p{color:#b4bfcc;max-width:460px;font-size:18px;line-height:1.6}.login-foot{font-size:11px;color:#8a94a6}
        .login-panel{position:relative;display:grid;place-items:center;padding:40px;background:var(--surface)}
        .login-theme{position:absolute;right:28px;top:28px;width:40px;height:40px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-secondary);display:grid;place-items:center}
        .login-card{width:100%;max-width:440px}.login-demo{display:inline-flex;border:1px solid var(--warning-subtle);background:var(--warning-subtle);color:var(--warning);border-radius:999px;padding:7px 10px;font-size:11px;font-weight:850;text-transform:uppercase;letter-spacing:.07em}.login-card h2{font-size:32px;margin:18px 0 6px;letter-spacing:-.03em}.login-card>p{color:var(--text-secondary);margin:0 0 24px}
        .role-list{display:grid;gap:10}.role-option{display:flex;align-items:center;gap:14;width:100%;border:1px solid var(--border);background:var(--surface);border-radius:14px;padding:14px;text-align:left;color:var(--text-primary)}.role-option:hover{border-color:var(--primary);background:color-mix(in srgb,var(--primary) 3%,var(--surface));transform:translateY(-1px)}.role-icon{width:42px;height:42px;flex:none;border-radius:11px;background:var(--primary-subtle);color:var(--primary);display:grid;place-items:center}.role-option b{display:block;font-size:14}.role-option span{display:flex;flex-direction:column}.role-option span span{font-size:12;color:var(--text-secondary);margin-top:3px}.role-arrow{margin-left:auto;color:var(--text-tertiary)}
        @media(max-width:900px){.login-shell{grid-template-columns:1fr}.login-story{min-height:280px;padding:32px 24px}.login-story h1{font-size:38px}.login-story p{font-size:15}.login-foot{display:none}.login-panel{min-height:calc(100vh - 280px);padding:52px 20px 32px}.login-theme{top:16px;right:16px}}
        @media(max-width:520px){.login-story{min-height:230px}.login-story h1{font-size:32px}.login-story p{max-width:340px}.login-panel{min-height:calc(100vh - 230px)}}
      `}</style>
      <section className="login-panel">
        <button className="login-theme" aria-label={`Switch to ${theme==="dark"?"light":"dark"} theme`} onClick={toggleTheme}>{theme==="dark"?<Sun size={18}/>:<Moon size={18}/>}</button>
        <div className="login-card">
          <div className="login-demo">Demo environment</div>
          <h2>Choose a demo role</h2>
          <p>Explore TutorDesk as a different member.</p>
          <div className="role-list">
            {roles.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.role}
                  onClick={() => { setRole(item.role); router.push("/dashboard"); }}
                  className="role-option"
                >
                  <div className="role-icon">
                    <Icon size={21} />
                  </div>
                  <div>
                    <b style={{ display: "block" }}>{item.title}</b>
                    <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{item.sub}</span>
                  </div>
                  <ArrowRight size={17} className="role-arrow"/>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
