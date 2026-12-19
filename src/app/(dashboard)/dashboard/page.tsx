"use client";
import { useAppStore } from "@/stores/app-store";
import { useRouter } from "next/navigation";
import { Users, GraduationCap, School, Clock3, ArrowUpRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const feeData=[{m:"Jul",v:72},{m:"Aug",v:86},{m:"Sep",v:81},{m:"Oct",v:92},{m:"Nov",v:88},{m:"Dec",v:96}];
export default function Dashboard(){
 const router=useRouter();
 const s=useAppStore();
 const active=s.students.filter(x=>x.status==="Active").length;
 const collected=s.obligations.reduce((sum,o)=>sum+o.paidPaise,0);
 const present=s.attendance.filter(a=>a.status==="Present").length;
 const attendancePct=s.attendance.length?Math.round(present/s.attendance.length*100):0;
 const cards: {label:string;value:number|string;icon:typeof Users;color:string;delta:string}[]=[
  {label:"Total students",value:s.students.length,icon:Users,color:"#6D5DFB",delta:"+12%"},
  {label:"Active students",value:active,icon:GraduationCap,color:"#20A67A",delta:"+8%"},
  {label:"Active tutors",value:s.tutors.filter(t=>t.status==="Active").length,icon:GraduationCap,color:"#F3A847",delta:"All available"},
  {label:"Active classes",value:s.classes.filter(c=>c.status==="Active").length,icon:School,color:"#3F86F7",delta:"+2 this month"},
 ];
 if(s.role==="student"){
  const mine=s.attendance.filter(a=>a.studentId===s.selectedStudentId);
  const pct=mine.length?Math.round(mine.filter(a=>a.status==="Present").length/mine.length*100):0;
  cards[0]={label:"Attendance",value:`${pct}%`,icon:Clock3,color:"#20A67A",delta:"This term"};
 }
 return <div>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",marginBottom:22}}>
   <div><div style={{color:"#77758A",fontSize:13}}>Saturday, 19 December</div><h1 style={{fontSize:28,margin:"5px 0"}}>{s.role==="owner"?"Good morning, Amit":s.role==="tutor"?"Good morning, Rahul":s.role==="student"?"Your learning overview":"Family overview"}</h1></div>
   {s.role==="owner"&&<button className="btn-primary" onClick={()=>router.push("/students")}>+ Add student</button>}
  </div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",gap:14}}>
   {cards.map(c=>{const Icon=c.icon;return <div className="card" key={c.label} style={{padding:18}}><div style={{display:"flex",justifyContent:"space-between"}}><div style={{width:40,height:40,borderRadius:11,background:`${c.color}14`,color:c.color,display:"grid",placeItems:"center"}}><Icon size={20}/></div><ArrowUpRight size={16} color="#B0ADBA"/></div><div style={{fontSize:27,fontWeight:800,marginTop:14}}>{c.value}</div><div style={{display:"flex",justifyContent:"space-between",marginTop:4,fontSize:12,color:"#77758A"}}><span>{c.label}</span><span style={{color:"#20A67A",fontWeight:700}}>{c.delta}</span></div></div>})}
  </div>
  {s.role==="owner"&&<div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:14,marginTop:14}}>
   <div className="card" style={{padding:20}}><div style={{display:"flex",justifyContent:"space-between"}}><div><b>Fee collection</b><div style={{fontSize:12,color:"#77758A",marginTop:4}}>Last 6 months</div></div><b style={{color:"#20A67A"}}>{`₹${(collected/100000).toFixed(1)}L`}</b></div><div style={{height:220,marginTop:18}}><ResponsiveContainer><AreaChart data={feeData}><defs><linearGradient id="fee" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6D5DFB" stopOpacity=".28"/><stop offset="95%" stopColor="#6D5DFB" stopOpacity="0"/></linearGradient></defs><XAxis dataKey="m" axisLine={false} tickLine={false} tick={{fontSize:12,fill:"#77758A"}}/><YAxis hide/><Tooltip/><Area type="monotone" dataKey="v" stroke="#6D5DFB" strokeWidth={3} fill="url(#fee)"/></AreaChart></ResponsiveContainer></div></div>
   <div className="card" style={{padding:20}}><b>Attendance today</b><div style={{display:"flex",alignItems:"center",gap:12,height:220}}><div style={{width:150,height:150}}><ResponsiveContainer><PieChart><Pie data={[{v:attendancePct},{v:100-attendancePct}]} innerRadius={48} outerRadius={68} dataKey="v" stroke="none"><Cell fill="#20A67A"/><Cell fill="#ECEAF2"/></Pie></PieChart></ResponsiveContainer></div><div><div style={{fontSize:30,fontWeight:800}}>{attendancePct}%</div><div style={{fontSize:12,color:"#77758A"}}>overall attendance</div></div></div></div>
  </div>}
  <div style={{display:"grid",gridTemplateColumns:"1.3fr 1fr",gap:14,marginTop:14}}>
   <div className="card" style={{padding:20}}><b>Upcoming sessions</b><div style={{display:"grid",gap:8,marginTop:14}}>{s.classes.slice(0,4).map((c,i)=><div key={c.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid #f1eff5"}}><div style={{width:42,textAlign:"center",borderRadius:9,background:i%2?"#FFF4D9":"#F1EFFF",padding:"7px 0",color:i%2?"#A16A13":"#6D5DFB",fontWeight:800,fontSize:12}}>{i%2?"TODAY":"TUE"}<div style={{fontSize:16}}>{20+i}</div></div><div style={{flex:1}}><b style={{fontSize:14}}>{c.name}</b><div style={{fontSize:12,color:"#77758A",marginTop:3}}>{c.schedule} · {c.room}</div></div><span className="badge">{c.type}</span></div>)}</div></div>
   <div className="card" style={{padding:20}}><b>Recent payments</b><div style={{display:"grid",gap:12,marginTop:16}}>{s.payments.slice(0,5).map(p=>{const student=s.students.find(x=>x.id===p.studentId);return <div key={p.id} style={{display:"flex",alignItems:"center",gap:10}}><div style={{width:36,height:36,borderRadius:"50%",background:"#E8F7F1",color:"#20A67A",display:"grid",placeItems:"center",fontWeight:800,fontSize:11}}>{student?.initials||"TD"}</div><div style={{flex:1}}><b style={{fontSize:13}}>{student?.name}</b><div style={{fontSize:11,color:"#77758A"}}>{p.method} · {p.date}</div></div><b style={{fontSize:13,color:"#20A67A"}}>+₹{(p.amountPaise/100).toLocaleString("en-IN")}</b></div>})}</div></div>
  </div>
 </div>
}
