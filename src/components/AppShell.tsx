"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore } from "@/stores/app-store";
import { Bell, ChevronDown, LayoutDashboard, Users, GraduationCap, School, CalendarDays, ClipboardCheck, IndianRupee, BookOpen, FileCheck2, BarChart3, Settings, Menu, X, UserRound, Megaphone } from "lucide-react";

const items = [
  {label:"Overview",href:"/dashboard",icon:LayoutDashboard,roles:["owner","tutor","student","parent"]},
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
  const {role,setRole,hydrated,students,selectedStudentId}=useAppStore();
  const [open,setOpen]=useState(false);
  useEffect(()=>{useAppStore.persist.rehydrate();},[]);
  useEffect(()=>{ if(hydrated && pathname!=="/login" && role==="owner" && pathname.startsWith("/student")) router.replace("/dashboard"); },[hydrated,pathname,role,router]);
  if(!hydrated) return <div style={{height:"100vh",display:"grid",placeItems:"center"}}><div className="card" style={{padding:24}}>Opening TutorDesk…</div></div>;
  const student=students.find(s=>s.id===selectedStudentId);
  const visible=items.filter(i=>i.roles.includes(role));
  return (
    <div style={{display:"flex",minHeight:"100vh"}}>
      <aside className={open?"mobile-open":" "} style={{width:240,position:"fixed",inset:"0 auto 0 0",background:"#171B2C",color:"white",padding:"20px 14px",zIndex:40,transition:"transform .2s"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,padding:"4px 10px 22px"}}>
          <div style={{width:36,height:36,borderRadius:11,background:"#6D5DFB",display:"grid",placeItems:"center",fontWeight:900}}>T</div>
          <div><div style={{fontWeight:800,fontSize:18}}>TutorDesk</div><div style={{fontSize:11,opacity:.55}}>Tuition management</div></div>
          <button aria-label="Close menu" onClick={()=>setOpen(false)} style={{marginLeft:"auto",color:"white",border:0,background:"transparent",display:"none"}}><X size={20}/></button>
        </div>
        <nav style={{display:"grid",gap:3}}>
          {visible.map(item=>{const Icon=item.icon;const active=pathname===item.href;return <Link key={item.href} href={item.href} onClick={()=>setOpen(false)} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 12px",borderRadius:9,textDecoration:"none",color:active?"white":"#B8BBC8",background:active?"rgba(109,93,251,.22)":"transparent",fontSize:14,fontWeight:active?700:500}}><Icon size={18}/>{item.label}</Link>})}
        </nav>
        <div style={{position:"absolute",bottom:18,left:14,right:14}}>
          <div style={{border:"1px solid rgba(255,255,255,.09)",borderRadius:12,padding:11}}>
            <div style={{fontSize:11,color:"#999DAC",marginBottom:5}}>DEMO ROLE</div>
            <select aria-label="Switch demo role" value={role} onChange={e=>setRole(e.target.value as typeof role)} style={{width:"100%",border:0,background:"#262A3B",color:"white",borderRadius:8,padding:"8px"}}><option value="owner">Owner / Admin</option><option value="tutor">Tutor</option><option value="student">Student</option><option value="parent">Parent</option></select>
          </div>
        </div>
      </aside>
      <main style={{marginLeft:240,width:"calc(100% - 240px)",minHeight:"100vh"}}>
        <header style={{height:68,background:"rgba(255,255,255,.92)",borderBottom:"1px solid #ebeaf2",display:"flex",alignItems:"center",padding:"0 28px",position:"sticky",top:0,zIndex:30}}>
          <button aria-label="Open menu" className="mobile-menu" onClick={()=>setOpen(true)} style={{border:0,background:"transparent",display:"none",marginRight:10}}><Menu size={22}/></button>
          <div style={{display:"flex",alignItems:"center",gap:8,color:"#77758A",fontSize:13}}><span>Home</span><span>/</span><b style={{color:"#171B2C"}}>{items.find(i=>i.href===pathname)?.label||"Overview"}</b></div>
          <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:12}}>
            <div style={{fontSize:11,fontWeight:800,color:"#A16A13",background:"#FFF4D9",border:"1px solid #FFE3A5",borderRadius:999,padding:"6px 9px"}}>DEMO ENVIRONMENT</div>
            <button aria-label="Notifications" style={{width:38,height:38,border:"1px solid #e8e6ef",borderRadius:10,background:"white",display:"grid",placeItems:"center",color:"#77758A",position:"relative"}}><Bell size={18}/><span style={{position:"absolute",right:7,top:6,width:7,height:7,borderRadius:"50%",background:"#F06A6A",border:"2px solid white"}}/></button>
            <div style={{display:"flex",alignItems:"center",gap:9}}>
              <div style={{width:38,height:38,borderRadius:"50%",background:"#EDEAFF",color:"#6D5DFB",display:"grid",placeItems:"center",fontWeight:800}}>{role==="owner"?"AM":role==="tutor"?"RM":student?.initials||"SJ"}</div>
              <div><div style={{fontWeight:800,fontSize:13}}>{role==="owner"?"Amit Mehra":role==="tutor"?"Dr. Rahul Menon":role==="student"?student?.name:"Seema Joshi"}</div><div style={{fontSize:11,color:"#878598",textTransform:"capitalize"}}>{role}</div></div>
              <ChevronDown size={15}/>
            </div>
          </div>
        </header>
        <div style={{padding:"24px 28px 40px"}}>{children}</div>
      </main>
      <style>{`@media(max-width:900px){aside{transform:translateX(-100%)}aside.mobile-open{transform:translateX(0)}main{margin-left:0!important;width:100%!important}.mobile-menu{display:block!important}aside.mobile-open button{display:block!important}}`}</style>
    </div>
  );
}
