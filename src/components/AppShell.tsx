"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/stores/app-store";
import {
  BarChart3, Bell, BookOpen, CalendarDays, ChevronDown, ClipboardCheck,
  FileCheck2, GraduationCap, IndianRupee, LayoutDashboard, LogOut, Menu, Megaphone,
  School, Search, Settings, UserRound, Users,
} from "lucide-react";
import { ThemeToggle, useTheme } from "@/components/ThemeProvider";

const items = [
  {label:"Dashboard",href:"/dashboard",icon:LayoutDashboard,roles:["owner","tutor","student","parent"]},
  {label:"Students",href:"/students",icon:Users,roles:["owner"]},
  {label:"Guardians",href:"/guardians",icon:UserRound,roles:["owner"]},
  {label:"Tutors",href:"/tutors",icon:GraduationCap,roles:["owner"]},
  {label:"Classes",href:"/classes",icon:School,roles:["owner","tutor"]},
  {label:"Timetable",href:"/timetable",icon:CalendarDays,roles:["owner","tutor","student","parent"]},
  {label:"Attendance",href:"/attendance",icon:ClipboardCheck,roles:["owner","tutor","student","parent"]},
  {label:"Fees",href:"/fees",icon:IndianRupee,roles:["owner","parent","student"]},
  {label:"Homework",href:"/homework",icon:BookOpen,roles:["owner","tutor","student","parent"]},
  {label:"Examinations",href:"/examinations",icon:FileCheck2,roles:["owner","tutor","student","parent"]},
  {label:"Announcements",href:"/announcements",icon:Megaphone,roles:["owner","tutor","student","parent"]},
  {label:"Reports",href:"/reports",icon:BarChart3,roles:["owner"]},
  {label:"Settings",href:"/settings",icon:Settings,roles:["owner"]},
];

export default function AppShell({children}:{children:React.ReactNode}) {
  const pathname=usePathname();
  const router=useRouter();
  const {role,setRole,logout,isAuthenticated,hydrated,students,classes,enrollments,selectedStudentId}=useAppStore();
  const {theme,toggleTheme}=useTheme();
  const [open,setOpen]=useState(false);
  const [searchValue,setSearchValue]=useState("");
  const [searchOpen,setSearchOpen]=useState(false);
  const [accountMenuOpen,setAccountMenuOpen]=useState(false);
  const accountMenuRef=useRef<HTMLDivElement>(null);
  const accountButtonRef=useRef<HTMLButtonElement>(null);
  useEffect(()=>{useAppStore.persist.rehydrate();},[]);
  useEffect(()=>{
    if(!accountMenuOpen) return;
    const closeOnOutside=(event:PointerEvent)=>{
      if(event.target && !accountMenuRef.current?.contains(event.target as Node)) setAccountMenuOpen(false);
    };
    const closeOnEscape=(event:KeyboardEvent)=>{
      if(event.key==="Escape") {
        setAccountMenuOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown",closeOnOutside);
    document.addEventListener("keydown",closeOnEscape);
    return ()=>{
      document.removeEventListener("pointerdown",closeOnOutside);
      document.removeEventListener("keydown",closeOnEscape);
    };
  },[accountMenuOpen]);
  useEffect(()=>{
    if(!hydrated) return;
    if(!isAuthenticated) {
      router.replace("/login");
      return;
    }
    if(role==="owner" && (pathname==="/student" || pathname.startsWith("/student/"))) router.replace("/dashboard");
  },[hydrated,isAuthenticated,pathname,role,router]);
  const visible=items.filter(i=>i.roles.includes(role));
  const permittedClasses=classes.filter(classRoom=>role==="tutor"?classRoom.tutorId==="T-001":role==="student"||role==="parent"?enrollments.some(enrollment=>enrollment.studentId===selectedStudentId&&enrollment.classId===classRoom.id):true);
  const permittedStudentIds=role==="owner"?new Set(students.map(student=>student.id)):role==="student"||role==="parent"?new Set([selectedStudentId]):new Set(enrollments.filter(enrollment=>permittedClasses.some(classRoom=>classRoom.id===enrollment.classId)).map(enrollment=>enrollment.studentId));
  const searchItems=[
    ...visible.map(i=>({label:i.label,detail:"Page",href:i.href})),
    ...students.filter(student=>permittedStudentIds.has(student.id)).map(student=>({label:student.name,detail:"Student",href:role==="owner"?"/students":role==="tutor"?"/classes":"/dashboard"})),
    ...permittedClasses.map(classRoom=>({label:classRoom.name,detail:"Class",href:"/classes"})),
  ];
  const searchResults=searchValue.trim()
    ? searchItems.filter(i=>i.label.toLowerCase().includes(searchValue.trim().toLowerCase())).slice(0,6)
    : [];
  if(!hydrated || !isAuthenticated) return <div className="boot-screen"><div className="glass-panel">Opening TutorDesk…</div></div>;
  const student=students.find(s=>s.id===selectedStudentId);
  const pageTitle=items.find(i=>i.href===pathname)?.label||"Dashboard";
  const profileName=role==="owner"?"Amit Mehra":role==="tutor"?"Dr. Rahul Menon":role==="student"?student?.name||"Student":"Seema Joshi";

  return (
    <div className="app-ambient">
      {open&&<button className="drawer-scrim" aria-label="Close navigation" onClick={()=>setOpen(false)}/>}
      <div className="app-frame">
        <aside className={`app-sidebar ${open?"mobile-open":""}`}>
          <Link className="brand-lockup" href="/dashboard" onClick={()=>setOpen(false)}>
            <span className="brand-mark">T</span>
            <span><strong>TutorDesk</strong><small>Learning, in focus</small></span>
          </Link>
          <div className="nav-caption">WORKSPACE</div>
          <nav className="side-nav" aria-label="Main navigation">
            {visible.map(item=>{
              const Icon=item.icon;
              const active=pathname===item.href;
              return <Link key={item.href} href={item.href} className={`nav-link ${active?"active":""}`} onClick={()=>setOpen(false)} aria-current={active?"page":undefined}>
                <Icon size={17} strokeWidth={1.8}/><span>{item.label}</span>
              </Link>;
            })}
          </nav>
          <div className="sidebar-bottom">
            <div className="role-switcher">
              <span className="nav-caption">DEMO ROLE</span>
              <select aria-label="Switch demo role" value={role} onChange={e=>setRole(e.target.value as typeof role)}>
                <option value="owner">Owner / Admin</option><option value="tutor">Tutor</option><option value="student">Student</option><option value="parent">Parent</option>
              </select>
            </div>
            <div className="sidebar-footnote"><span className="status-dot"/> Local demo workspace</div>
          </div>
        </aside>
        <main className="app-main">
          <header className="topbar">
            <button aria-label="Open menu" className="mobile-menu" onClick={()=>setOpen(true)}><Menu size={20}/></button>
            <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{pageTitle}</strong></div>
            <div className="global-search">
              <Search size={16}/>
              <input aria-label="Search TutorDesk" placeholder="Search students, classes…" value={searchValue} onFocus={()=>setSearchOpen(true)} onBlur={()=>window.setTimeout(()=>setSearchOpen(false),140)} onChange={e=>setSearchValue(e.target.value)}/>
              <kbd>⌘ K</kbd>
              {searchOpen&&searchResults.length>0&&<div className="search-results">{searchResults.map((item,index)=><Link key={`${item.href}-${item.label}-${index}`} href={item.href} onClick={()=>{setSearchValue("");setSearchOpen(false)}}><Search size={14}/><span>{item.label}</span><small>{item.detail}</small></Link>)}</div>}
            </div>
            <div className="topbar-actions">
              <span className="demo-pill"><span className="status-dot"/>Demo environment</span>
              <ThemeToggle theme={theme} onToggle={toggleTheme}/>
              <button aria-label="Notifications" className="icon-button notification-button"><Bell size={17}/><i/></button>
              <div className={`account-menu ${accountMenuOpen?"account-menu-open":""}`} ref={accountMenuRef}>
                <button type="button" className="profile-menu" aria-label={`Account options for ${profileName}`} aria-expanded={accountMenuOpen} onClick={()=>setAccountMenuOpen(value=>!value)} ref={accountButtonRef}>
                  <span className="profile-avatar">{role==="owner"?"AM":role==="tutor"?"RM":student?.initials||"SJ"}</span>
                  <span className="profile-copy"><strong>{profileName}</strong><small>{role==="owner"?"Administrator":role}</small></span>
                  <ChevronDown size={14}/>
                </button>
                {accountMenuOpen&&<div className="account-menu-popover">
                  <button type="button" className="account-menu-item" onClick={()=>{setAccountMenuOpen(false);logout();router.replace("/login");}}>
                    <LogOut size={16}/>Log out
                  </button>
                </div>}
              </div>
            </div>
          </header>
          <div className="page-content">{children}</div>
        </main>
      </div>
    </div>
  );
}
