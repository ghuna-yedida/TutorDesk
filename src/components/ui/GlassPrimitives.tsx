"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        {eyebrow && (
          <div className="eyebrow">
            <span className="status-dot" />
            {eyebrow}
          </div>
        )}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}

export function GlassCard({
  children,
  className = "",
  hover = false,
  style,
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`glass-panel ${hover ? "glass-panel-interactive" : ""} ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

export function GlassStatCard({
  kicker,
  value,
  meta,
  icon,
  tone = "blue",
}: {
  kicker: string;
  value: string | number;
  meta: string;
  icon?: ReactNode;
  tone?: "blue" | "gold" | "green" | "indigo";
}) {
  return (
    <article className={`glass-panel stat-card stat-tone-${tone}`}>
      <div className="stat-card-top">
        <span className="panel-kicker">{kicker}</span>
        {icon && <span className={`stat-icon stat-icon-${tone}`}>{icon}</span>}
      </div>
      <strong className="stat-value">{value}</strong>
      <span className="stat-meta">{meta}</span>
    </article>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-state-icon" aria-hidden="true">
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}

export function AccessDenied({
  role,
  route,
}: {
  role: string;
  route: string;
}) {
  return (
    <div className="access-denied-wrap">
      <div className="glass-panel access-denied-card" role="alert">
        <div className="access-denied-icon" aria-hidden="true">
          <ShieldAlert size={28} />
        </div>
        <span className="panel-kicker">ACCESS RESTRICTED</span>
        <h1>You don&apos;t have access to this page</h1>
        <p>
          Your current role (<strong>{role}</strong>) cannot open <code>{route}</code>.
          Switch to an authorized role or return to your dashboard.
        </p>
        <Link href="/dashboard" className="btn-primary">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>
      </div>
    </div>
  );
}

export function AvatarChip({
  initials,
  tone = "blue",
  size = "md",
}: {
  initials: string;
  tone?: "blue" | "gold" | "green" | "indigo";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={`avatar-chip avatar-${tone} avatar-${size}`} aria-hidden="true">
      {initials}
    </span>
  );
}
