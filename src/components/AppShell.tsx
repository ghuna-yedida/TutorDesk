"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/stores/app-store";
import {
  Bell, BookOpen, CalendarDays, ChevronDown, ChevronLeft, ClipboardCheck,
  FileCheck2, GraduationCap, LayoutDashboard, Megaphone, Menu, Moon,
  Search, Settings, School, Sun, UserRound, Users, IndianRupee, BarChart3, X, LogOut,
} from "lucide-react";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: ["owner","tutor","student","parent"] },
  { label: "Students", href: "/students", icon: Users, roles: ["owner"] },
  { label: "Guardians", href: "/guardians", icon: UserRound, roles: ["owner"] },
  { label: "Tutors", href: "/tutors", icon: GraduationCap, roles: ["owner"] },
  { label: "Classes", href: "/classes", icon: School, roles: ["owner","tutor"] },
  { label: "Timetable", href: "/timetable", icon: CalendarDays, roles: ["owner","tutor","student","parent"] },
  { label: "Attendance", href: "/attendance", icon: ClipboardCheck, roles: ["owner","tutor","student","parent"] },
  { label: "Fees", href: "/fees", icon: IndianRupee, roles: ["owner","parent","student"] },
  { label: "Homework", href: "/homework", icon: BookOpen, roles: ["owner","tutor","student","parent"] },
  { label: "Examinations", href: "/examinations", icon: FileCheck2, roles: ["owner","tutor","student","parent"] },
  { label: "Announcements", href: "/announcements", icon: Megaphone, roles: ["owner","tutor","student","parent"] },
  { label: "Reports", href: "/reports", icon: BarChart3, roles: ["owner"] },
  { label: "Settings", href: "/settings", icon: Settings, roles: ["owner"] },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, setRole, logout, hydrated, students, selectedStudentId } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<"light"|"dark">("light");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { useAppStore.persist.rehydrate(); }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (hydrated && pathname !== "/login" && role === "owner" && pathname.startsWith("/student")) router.replace("/dashboard");
  }, [hydrated, pathname, role, router]);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("tutordesk-theme", next);
    setTheme(next);
  }
  function logoutSession() {
    logout();
    sessionStorage.removeItem("tutordesk-open-add-student");
    setProfileOpen(false);
    router.push("/login");
  }
  function runSearch(event: React.FormEvent) {
    event.preventDefault();
    const query = search.trim().toLowerCase();
    const match = navItems.find(item => item.label.toLowerCase().includes(query));
    if (match) { router.push(match.href); setSearch(""); }
  }

  if (!hydrated) {
    return <div style={{ minHeight:"100vh", display:"grid", placeItems:"center", background:"var(--background)" }}><div className="card" style={{ padding:24, color:"var(--text-primary)" }}>Opening TutorDesk…</div></div>;
  }

  const student = students.find(s => s.id === selectedStudentId);
  const visible = navItems.filter(item => item.roles.includes(role));
  const activeLabel = navItems.find(item => item.href === pathname)?.label || "Overview";
  const roleName = role === "owner" ? "Amit Mehra" : role === "tutor" ? "Dr. Rahul Menon" : role === "student" ? student?.name : "Seema Joshi";
  const initials = roleName?.split(" ").map(word => word[0]).join("").slice(0,2).toUpperCase() || "TD";

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-overlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`app-sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="brand-row">
          <Link href="/dashboard" className="brand" aria-label="TutorDesk dashboard">
            <span className="brand-mark">T</span>
            <span className="brand-copy"><strong>TutorDesk</strong><small>Tuition management</small></span>
          </Link>
          <button className="sidebar-close" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X size={20}/></button>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {visible.map(item => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href} className={`nav-item ${active ? "active" : ""}`} title={collapsed ? item.label : undefined} onClick={() => setMobileOpen(false)}>
                <Icon size={18} strokeWidth={active ? 2.3 : 1.8}/>
                <span>{item.label}</span>
                {active && <span className="nav-active-dot" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="demo-role-card">
            <label htmlFor="demo-role">Demo role</label>
            <select id="demo-role" value={role} onChange={event => setRole(event.target.value as typeof role)}>
              <option value="owner">Owner / Admin</option>
              <option value="tutor">Tutor</option>
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>
          </div>
        </div>
        <button className="collapse-button" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed(value => !value)}>
          <ChevronLeft size={16} style={{ transform: collapsed ? "rotate(180deg)" : "none" }}/>
        </button>
      </aside>

      <main className={`app-main ${collapsed ? "sidebar-collapsed" : ""}`}>
        <header className="app-header">
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={21}/></button>
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><b>{activeLabel}</b></div>
          <form className="global-search" role="search" onSubmit={runSearch}>
            <Search size={16}/>
            <input ref={searchRef} value={search} onChange={event => setSearch(event.target.value)} aria-label="Search pages" placeholder="Search pages"/>
            <kbd>⌘ K</kbd>
          </form>
          <div className="header-actions">
            <span className="demo-pill">Demo</span>
            <button className="icon-button" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={toggleTheme}>
              {theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}
            </button>
            <div className="notification-wrap">
              <button className="icon-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(value => !value)}>
                <Bell size={18}/><span className="notification-dot"/>
              </button>
              {notificationsOpen && (
                <div className="notification-panel">
                  <div className="notification-title"><b>Notifications</b><span>3 new</span></div>
                  <button onClick={() => { setNotificationsOpen(false); router.push("/fees"); }}><span className="notice-icon">₹</span><span><b>Fee payment received</b><small>5 minutes ago</small></span></button>
                  <button onClick={() => { setNotificationsOpen(false); router.push("/homework"); }}><span className="notice-icon homework">HW</span><span><b>New homework submission</b><small>18 minutes ago</small></span></button>
                </div>
              )}
            </div>
            <div className="profile-wrap">
              <button className="profile-button" onClick={() => setProfileOpen(value => !value)} aria-expanded={profileOpen} aria-label="Open profile menu">
                <span className="avatar">{initials}</span>
                <span className="profile-copy"><b>{roleName}</b><small>{role}</small></span>
                <ChevronDown size={15}/>
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <div className="profile-menu-heading"><span className="avatar">{initials}</span><span><b>{roleName}</b><small>{role}</small></span></div>
                  <button onClick={() => { setProfileOpen(false); router.push("/settings"); }}><Settings size={16}/>Account settings</button>
                  <button className="logout-menu-item" onClick={logoutSession}><LogOut size={16}/>Log out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="app-content">{children}</div>
      </main>

      <style>{`
        .app-shell{min-height:100vh}
        .app-sidebar{position:fixed;z-index:50;inset:0 auto 0 0;width:240px;background:var(--sidebar);border-right:1px solid var(--border);padding:18px 12px;display:flex;flex-direction:column;transition:width var(--transition),transform var(--transition);box-shadow:var(--shadow-sm)}
        .app-sidebar.collapsed{width:76px}
        .brand-row{height:46px;display:flex;align-items:center;padding:0 8px 10px}
        .brand{display:flex;align-items:center;gap:10;text-decoration:none;color:var(--text-primary);min-width:0}
        .brand-mark{width:34px;height:34px;flex:none;border-radius:10px;background:var(--royal-navy);display:grid;place-items:center;color:#fff;font-size:16px;font-weight:900;box-shadow:0 7px 18px rgba(11,31,51,.16)}
        [data-theme="dark"] .brand-mark{background:var(--gold);color:var(--deep-navy);box-shadow:0 7px 18px rgba(198,161,91,.10)}
        .brand-copy{display:flex;flex-direction:column;min-width:0}.brand-copy strong{font-size:17px;letter-spacing:-.02em}.brand-copy small{color:var(--text-secondary);font-size:10px;margin-top:1px}
        .sidebar-close{display:none;border:0;background:transparent;color:var(--text-secondary);margin-left:auto}
        .sidebar-nav{display:grid;gap:3;margin-top:14px}
        .nav-item{position:relative;height:42px;display:flex;align-items:center;gap:11;padding:0 11px;border-radius:10px;text-decoration:none;color:var(--sidebar-text);font-size:14px;font-weight:650}
        .nav-item:hover{background:color-mix(in srgb,var(--primary) 6%,var(--sidebar));color:var(--text-primary)}
        .nav-item.active{background:var(--sidebar-active);color:var(--primary)}
        .nav-active-dot{margin-left:auto;width:5px;height:5px;border-radius:50%;background:var(--gold)}
        .sidebar-footer{margin-top:auto;padding:0 2px 10px}
        .demo-role-card{border:1px solid var(--border);border-radius:12px;padding:9px;background:var(--surface)}
        .demo-role-card label{display:block;color:var(--text-tertiary);font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.12em;margin:0 0 6px 2px}
        .demo-role-card select{width:100%;height:36px;border:1px solid var(--border);border-radius:8px;background:var(--surface-elevated);color:var(--text-primary);padding:0 8px;font-size:12px;font-weight:700}
        .collapse-button{position:absolute;right:-12px;top:82px;width:24px;height:24px;border-radius:50%;border:1px solid var(--border);background:var(--surface);color:var(--text-secondary);display:grid;place-items:center;box-shadow:var(--shadow-sm)}
        .app-main{margin-left:240px;width:calc(100% - 240px);min-height:100vh;transition:margin var(--transition),width var(--transition)}
        .app-main.sidebar-collapsed{margin-left:76px;width:calc(100% - 76px)}
        .app-header{height:68px;position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--background) 88%,transparent);backdrop-filter:blur(16px);border-bottom:1px solid var(--border);display:flex;align-items:center;padding:0 28px}
        .breadcrumb{display:flex;align-items:center;gap:8;font-size:13px;color:var(--text-secondary);white-space:nowrap}.breadcrumb b{color:var(--text-primary)}.breadcrumb-slash{color:var(--text-tertiary)}
        .global-search{width:min(280px,24vw);height:38px;margin-left:auto;margin-right:12px;border:1px solid var(--border);border-radius:10px;background:var(--surface);display:flex;align-items:center;gap:8;padding:0 8px 0 11px;color:var(--text-tertiary)}
        .global-search input{min-width:0;width:100%;border:0;outline:none;background:transparent;color:var(--text-primary);font-size:13px}.global-search input::placeholder{color:var(--text-tertiary)}.global-search kbd{font-size:10px;color:var(--text-tertiary);border:1px solid var(--border);border-radius:5px;padding:2px 5px;background:var(--background);white-space:nowrap}
        .header-actions{display:flex;align-items:center;gap:8}.demo-pill{border:1px solid var(--warning-subtle);background:var(--warning-subtle);color:var(--warning);border-radius:999px;padding:5px 8px;font-size:10px;font-weight:850;text-transform:uppercase;letter-spacing:.08em}
        .icon-button{width:38px;height:38px;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-secondary);display:grid;place-items:center}.icon-button:hover{color:var(--primary);border-color:var(--primary)}
        .notification-wrap{position:relative}.notification-dot{position:absolute;right:7px;top:7px;width:7px;height:7px;border:2px solid var(--surface);border-radius:50%;background:var(--error)}
        .notification-panel{position:absolute;right:0;top:46px;width:300px;border:1px solid var(--border);border-radius:14px;background:var(--surface-elevated);box-shadow:var(--shadow-lg);padding:8px}
        .notification-title{display:flex;justify-content:space-between;padding:8px 8px 10px;font-size:13}.notification-title span{color:var(--primary);font-size:11}
        .notification-panel button{width:100%;border:0;background:transparent;color:var(--text-primary);border-radius:9px;padding:9px;display:flex;align-items:center;gap:9;text-align:left}.notification-panel button:hover{background:var(--background)}
        .notice-icon{width:34px;height:34px;border-radius:9px;background:var(--success-subtle);color:var(--success);display:grid;place-items:center;font-weight:800}.notice-icon.homework{background:var(--primary-subtle);color:var(--primary)}
        .notification-panel button>span:last-child{display:flex;flex-direction:column}.notification-panel button b{font-size:12}.notification-panel button small{font-size:10;color:var(--text-secondary);margin-top:3px}
        .profile-button{height:46px;border:0;background:transparent;color:var(--text-primary);display:flex;align-items:center;gap:8;padding:3px 4px;border-radius:10px}.profile-button:hover{background:var(--surface)}
        .profile-wrap{position:relative}.profile-menu{position:absolute;right:0;top:52px;width:220px;padding:8px;border:1px solid var(--border);border-radius:14px;background:var(--surface-elevated);box-shadow:var(--shadow-lg);z-index:70}
        .profile-menu-heading{display:flex;align-items:center;gap:9;padding:8px 8px 10px;margin-bottom:4;border-bottom:1px solid var(--border)}.profile-menu-heading>span:last-child{display:flex;flex-direction:column}.profile-menu-heading b{font-size:12}.profile-menu-heading small{text-transform:capitalize;color:var(--text-secondary);font-size:10;margin-top:2px}
        .profile-menu button{width:100%;min-height:38px;border:0;border-radius:9px;background:transparent;color:var(--text-primary);display:flex;align-items:center;gap:9;padding:8px;text-align:left;font-size:13;font-weight:700}.profile-menu button:hover{background:var(--background);color:var(--primary)}.profile-menu .logout-menu-item{color:var(--error)}.profile-menu .logout-menu-item:hover{background:var(--error-subtle);color:var(--error)}
        .avatar{width:38px;height:38px;border-radius:11px;background:var(--primary-subtle);color:var(--primary);display:grid;place-items:center;font-size:12px;font-weight:850}.profile-copy{display:flex;flex-direction:column;text-align:left;min-width:90px}.profile-copy b{font-size:12}.profile-copy small{text-transform:capitalize;font-size:10px;color:var(--text-secondary);margin-top:2px}
        .app-content{max-width:1440px;margin:0 auto;padding:24px 28px 48px}
        .mobile-menu{display:none}.mobile-overlay{display:none}
        .app-sidebar.collapsed .brand-copy,.app-sidebar.collapsed .nav-item span:not(.nav-active-dot),.app-sidebar.collapsed .demo-role-card{display:none}
        .app-sidebar.collapsed .brand-row{justify-content:center;padding-left:0;padding-right:0}.app-sidebar.collapsed .nav-item{justify-content:center;padding:0}.app-sidebar.collapsed .sidebar-footer{padding:0}
        @media(max-width:900px){
          .app-sidebar{width:240px!important;transform:translateX(-100%);box-shadow:var(--shadow-lg)}.app-sidebar.mobile-open{transform:translateX(0)}
          .app-main,.app-main.sidebar-collapsed{margin-left:0!important;width:100%!important}.app-header{padding:0 16px}.mobile-menu{display:grid;place-items:center;width:38px;height:38px;margin-right:8;border:1px solid var(--border);border-radius:10px;background:var(--surface);color:var(--text-primary)}
          .breadcrumb span:first-child,.breadcrumb-slash{display:none}.sidebar-close{display:grid!important;place-items:center}.collapse-button{display:none}.mobile-overlay{display:block;position:fixed;z-index:45;inset:0;border:0;background:rgba(0,0,0,.38);backdrop-filter:blur(2px)}
          .global-search{display:none}.profile-copy{display:none}.app-content{padding:20px 16px 40px}.demo-pill{display:none}
        }
        @media(max-width:560px){
          .breadcrumb{display:none}.header-actions{margin-left:auto}.profile-button{padding:0}.profile-button>svg{display:none}.notification-panel{position:fixed;left:12px;right:12px;top:62px;width:auto}.profile-menu{position:fixed;left:12px;right:12px;top:62px;width:auto}.app-header{height:60px}
        }
      `}</style>
    </div>
  );
}
