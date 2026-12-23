"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarCheck2,
  ChevronRight,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import { DEMO_ACCOUNTS } from "@/lib/demo-auth";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";

const ROLE_ICONS = {
  owner: ShieldCheck,
  tutor: GraduationCap,
  student: UserRound,
  parent: Users,
} as const;

export default function Login() {
  const loginWithCredentials = useAppStore((state) => state.loginWithCredentials);
  const setRole = useAppStore((state) => state.setRole);
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    const result = loginWithCredentials(email, password);
    if (!result.ok) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    toast.success(`Welcome back — signed in as ${result.role}`);
    router.push("/dashboard");
  };

  const handleQuickRole = (role: (typeof DEMO_ACCOUNTS)[number]["role"], name: string) => {
    setError(null);
    setRole(role);
    toast.success(`Signed in as ${name}`);
    router.push("/dashboard");
  };

  return (
    <main className="login-page">
      <div className="login-theme-toggle">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>

      <section className="login-hero">
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span className="brand-mark">T</span>
          <div>
            <b style={{ display: "block", fontSize: 19, color: "#FFFFFF" }}>TutorDesk</b>
            <small style={{ color: "#9FB2C6", fontSize: 11 }}>BrightPath Learning Centre</small>
          </div>
        </div>

        <div>
          <span className="login-kicker">THE COMPLETE TUITION OS</span>
          <h1>
            Teach smarter.
            <br />
            Manage better.
          </h1>
          <p>
            A refined, connected workspace for tuition centre owners, tutors, students, and
            families — with unified schedules, attendance, fees, and academic results.
          </p>

          <div className="login-features">
            <div className="login-feature-item">
              <CalendarCheck2 size={17} />
              <span>Session-based attendance &amp; role-specific timetables</span>
            </div>
            <div className="login-feature-item">
              <ShieldCheck size={17} />
              <span>Dedicated portals for Owner, Tutor, Student &amp; Parent</span>
            </div>
            <div className="login-feature-item">
              <Sparkles size={17} />
              <span>Partial fee tracking, homework reviews &amp; report cards</span>
            </div>
          </div>
        </div>

        <div className="login-hero-foot">
          <span className="status-dot" />
          <span>DEMO ENVIRONMENT · Synthetic local browser data</span>
        </div>
      </section>

      <section className="login-panel-wrap">
        <div className="login-card">
          <span className="demo-pill">
            <span className="status-dot" />
            Demo environment
          </span>
          <h2>Sign in to TutorDesk</h2>
          <p className="login-lead">
            Enter a demo account email and password, or choose a role below for instant access.
          </p>

          {error && (
            <div className="login-alert" role="alert">
              <AlertCircle size={16} style={{ flex: "none", marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid" noValidate>
            <div>
              <label className="field-label" htmlFor="login-email">
                Email address
              </label>
              <div className="search-field-wrap" style={{ maxWidth: "100%" }}>
                <Mail size={15} className="search-field-icon" />
                <input
                  id="login-email"
                  type="email"
                  className="field"
                  autoComplete="username"
                  placeholder="owner@tutordesk.in"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError(null);
                  }}
                />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="login-password">
                Password
              </label>
              <div className="password-wrap">
                <div className="search-field-wrap" style={{ maxWidth: "100%" }}>
                  <Lock size={15} className="search-field-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    className="field"
                    autoComplete="current-password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError(null);
                    }}
                  />
                </div>
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="login-divider">Quick demo role access</div>

          <div className="demo-role-grid">
            {DEMO_ACCOUNTS.map((account) => {
              const Icon = ROLE_ICONS[account.role];
              return (
                <button
                  key={account.role}
                  type="button"
                  className="demo-role-btn"
                  onClick={() => handleQuickRole(account.role, account.name)}
                >
                  <span className="demo-role-icon">
                    <Icon size={18} />
                  </span>
                  <span className="demo-role-copy">
                    <strong>{account.title}</strong>
                    <span>
                      {account.subtitle} · {account.email}
                    </span>
                  </span>
                  <ChevronRight size={16} className="demo-role-arrow" />
                </button>
              );
            })}
          </div>

          <div className="demo-disclaimer">
            <strong>Demo authentication notice:</strong> Credentials are stored locally in this
            frontend prototype (see <code>docs/DEMO_CREDENTIALS.md</code>). Not intended for
            production identity security.
          </div>
        </div>
      </section>
    </main>
  );
}
