"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Megaphone,
  School,
  Search,
  Settings,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useAppStore } from "@/stores/app-store";
import { canAccessRole } from "@/lib/business-rules";
import { staticAnnouncements } from "@/data/announcements";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";
import { AccessDenied } from "@/components/ui/GlassPrimitives";
import { getDemoAccountByRole } from "@/lib/demo-auth";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, roles: ["owner", "tutor", "student", "parent"] },
  { label: "Students", href: "/students", icon: Users, roles: ["owner"] },
  { label: "Guardians", href: "/guardians", icon: UserRound, roles: ["owner"] },
  { label: "Tutors", href: "/tutors", icon: GraduationCap, roles: ["owner"] },
  { label: "Classes", href: "/classes", icon: School, roles: ["owner", "tutor"] },
  { label: "Timetable", href: "/timetable", icon: CalendarDays, roles: ["owner", "tutor", "student", "parent"] },
  { label: "Attendance", href: "/attendance", icon: ClipboardCheck, roles: ["owner", "tutor", "student", "parent"] },
  { label: "Fees", href: "/fees", icon: IndianRupee, roles: ["owner", "parent", "student"] },
  { label: "Homework", href: "/homework", icon: BookOpen, roles: ["owner", "tutor", "student", "parent"] },
  { label: "Examinations", href: "/examinations", icon: FileCheck2, roles: ["owner", "tutor", "student", "parent"] },
  { label: "Announcements", href: "/announcements", icon: Megaphone, roles: ["owner", "tutor", "student", "parent"] },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: ["owner"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["owner"] },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    role,
    setRole,
    logout,
    isAuthenticated,
    hydrated,
    students,
    classes,
    enrollments,
    selectedStudentId,
    orgName,
  } = useAppStore();
  const { theme, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    useAppStore.persist.rehydrate();
  }, []);

  // Global Cmd/Ctrl + K shortcut to focus search
  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, []);

  // Close floating popovers on outside click / Escape
  useEffect(() => {
    if (!accountMenuOpen && !notificationsOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (accountMenuOpen && target && !accountMenuRef.current?.contains(target)) {
        setAccountMenuOpen(false);
      }
      if (notificationsOpen && target && !notifRef.current?.contains(target)) {
        setNotificationsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (accountMenuOpen) {
          setAccountMenuOpen(false);
          accountButtonRef.current?.focus();
        }
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [accountMenuOpen, notificationsOpen]);

  // Redirect unauthenticated users back to login
  useEffect(() => {
    if (!hydrated) return;
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [hydrated, isAuthenticated, router]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="boot-screen">
        <div className="glass-panel" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="brand-mark" style={{ width: 32, height: 32, fontSize: 15 }}>T</span>
          <span>Opening TutorDesk…</span>
        </div>
      </div>
    );
  }

  const visibleNav = navItems.filter((item) => item.roles.includes(role));
  const permittedClasses = classes.filter((classRoom) =>
    role === "tutor"
      ? classRoom.tutorId === "T-001"
      : role === "student" || role === "parent"
        ? enrollments.some((e) => e.studentId === selectedStudentId && e.classId === classRoom.id)
        : true,
  );
  const permittedStudentIds =
    role === "owner"
      ? new Set(students.map((student) => student.id))
      : role === "student" || role === "parent"
        ? new Set([selectedStudentId])
        : new Set(
            enrollments
              .filter((e) => permittedClasses.some((c) => c.id === e.classId))
              .map((e) => e.studentId),
          );

  const searchItems = [
    ...visibleNav.map((item) => ({ label: item.label, detail: "Page", href: item.href })),
    ...students
      .filter((student) => permittedStudentIds.has(student.id))
      .map((student) => ({
        label: student.name,
        detail: "Student",
        href: role === "owner" ? "/students" : role === "tutor" ? "/classes" : "/dashboard",
      })),
    ...permittedClasses.map((classRoom) => ({
      label: classRoom.name,
      detail: "Class",
      href: "/classes",
    })),
  ];

  const query = searchValue.trim().toLowerCase();
  const searchResults = query
    ? searchItems.filter((item) => item.label.toLowerCase().includes(query)).slice(0, 6)
    : [];

  const student = students.find((s) => s.id === selectedStudentId);
  const account = getDemoAccountByRole(role);
  const profileName = role === "student" ? student?.name || account.name : account.name;
  const profileInitials = role === "student" ? student?.initials || account.initials : account.initials;
  const pageTitle = navItems.find((item) => item.href === pathname)?.label || "Dashboard";
  const routeAllowed = canAccessRole(role, pathname);

  const handleLogout = () => {
    setAccountMenuOpen(false);
    setNotificationsOpen(false);
    setDrawerOpen(false);
    logout();
    router.replace("/login");
  };

  return (
    <div className="app-ambient">
      {drawerOpen && (
        <button
          type="button"
          className="drawer-scrim"
          aria-label="Close navigation"
          onClick={() => setDrawerOpen(false)}
        />
      )}
      <div className="app-frame">
        <aside className={`app-sidebar ${drawerOpen ? "mobile-open" : ""}`}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Link className="brand-lockup" href="/dashboard" onClick={() => setDrawerOpen(false)}>
              <span className="brand-mark">T</span>
              <span>
                <strong>TutorDesk</strong>
                <small>{orgName}</small>
              </span>
            </Link>
            {drawerOpen && (
              <button
                type="button"
                className="icon-button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                style={{ marginBottom: 18 }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <span className="nav-caption">Workspace</span>
          <nav className="side-nav" aria-label="Main navigation">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link ${active ? "active" : ""}`}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={17} strokeWidth={1.85} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <div className="role-switcher">
              <span className="nav-caption">Demo Role</span>
              <div className="role-select-wrap">
                <select
                  aria-label="Switch demo role"
                  value={role}
                  onChange={(event) => {
                    const nextRole = event.target.value as typeof role;
                    setRole(nextRole);
                    if (!canAccessRole(nextRole, pathname)) {
                      router.replace("/dashboard");
                    }
                  }}
                >
                  <option value="owner">Owner / Admin</option>
                  <option value="tutor">Tutor</option>
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                </select>
                <ChevronDown size={14} className="role-select-chevron" />
              </div>
            </div>
            <div className="sidebar-footnote">
              <span className="status-dot" /> Local demo workspace
            </div>
          </div>
        </aside>

        <main className="app-main" id="main-content">
          <header className="topbar">
            <button
              type="button"
              aria-label="Open menu"
              className="mobile-menu"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div className="breadcrumbs">
              <span>Workspace</span>
              <span className="crumb-slash">/</span>
              <strong>{pageTitle}</strong>
            </div>

            <div className="global-search">
              <Search size={15} />
              <input
                ref={searchInputRef}
                aria-label="Search TutorDesk"
                placeholder="Search students, classes…"
                value={searchValue}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
                onChange={(event) => setSearchValue(event.target.value)}
              />
              <kbd>⌘ K</kbd>
              {searchOpen && query.length > 0 && (
                <div className="search-results" role="listbox" aria-label="Search results">
                  {searchResults.length > 0 ? (
                    searchResults.map((item, index) => (
                      <Link
                        key={`${item.href}-${item.label}-${index}`}
                        href={item.href}
                        onClick={() => {
                          setSearchValue("");
                          setSearchOpen(false);
                        }}
                      >
                        <Search size={13} />
                        <span>{item.label}</span>
                        <small>{item.detail}</small>
                      </Link>
                    ))
                  ) : (
                    <div className="search-empty">No matching results found.</div>
                  )}
                </div>
              )}
            </div>

            <div className="topbar-actions">
              <span className="demo-pill">
                <span className="status-dot" />
                Demo environment
              </span>
              <ThemeToggle theme={theme} onToggle={toggleTheme} />

              <div className="popover-anchor" ref={notifRef}>
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={notificationsOpen}
                  className="icon-button notification-button"
                  onClick={() => {
                    setNotificationsOpen((v) => !v);
                    setAccountMenuOpen(false);
                  }}
                >
                  <Bell size={17} />
                  <i aria-hidden="true" />
                </button>
                {notificationsOpen && (
                  <div className="floating-popover" role="region" aria-label="Notifications">
                    <div className="popover-header">
                      <span>Updates ({staticAnnouncements.length})</span>
                      <Link href="/announcements" onClick={() => setNotificationsOpen(false)}>
                        View all
                      </Link>
                    </div>
                    <div className="popover-list">
                      {staticAnnouncements.map((item) => (
                        <Link
                          key={item.id}
                          href="/announcements"
                          className="popover-note"
                          onClick={() => setNotificationsOpen(false)}
                        >
                          <strong>{item.title}</strong>
                          <span>{item.body}</span>
                          <small>
                            {item.audience} · {item.date}
                          </small>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div
                className={`account-menu ${accountMenuOpen ? "account-menu-open" : ""}`}
                ref={accountMenuRef}
              >
                <button
                  type="button"
                  className="profile-menu"
                  aria-label={`Account options for ${profileName}`}
                  aria-expanded={accountMenuOpen}
                  onClick={() => {
                    setAccountMenuOpen((value) => !value);
                    setNotificationsOpen(false);
                  }}
                  ref={accountButtonRef}
                >
                  <span className="profile-avatar">{profileInitials}</span>
                  <span className="profile-copy">
                    <strong>{profileName}</strong>
                    <small>{role === "owner" ? "Administrator" : role}</small>
                  </span>
                  <ChevronDown size={14} />
                </button>
                {accountMenuOpen && (
                  <div className="account-menu-popover">
                    <div className="account-menu-meta">
                      <strong>{profileName}</strong>
                      <small>{account.email}</small>
                    </div>
                    {role === "owner" && (
                      <Link
                        href="/settings"
                        className="account-menu-item"
                        onClick={() => setAccountMenuOpen(false)}
                      >
                        <Settings size={15} /> Organisation settings
                      </Link>
                    )}
                    <button
                      type="button"
                      className="account-menu-item account-menu-danger"
                      onClick={handleLogout}
                    >
                      <LogOut size={15} /> Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="page-content page-enter" key={`${role}-${pathname}`}>
            {routeAllowed ? children : <AccessDenied role={role} route={pathname} />}
          </div>
        </main>
      </div>
    </div>
  );
}
