"use client";
import { useState } from "react";
import { useAppStore } from "@/stores/app-store";
import { Plus, Users } from "lucide-react";
export default function Classes(){
 const s=useAppStore();const [open,setOpen]=useState(false);const [name,setName]=useState("");
 function add(){if(!name)return;s.addClass({id:`CLS-${Date.now()}`,name,subject:"Mathematics",tutorId:s.tutors[0].id,type:"Group",capacity:12,feePaise:300000,status:"Active",schedule:"Mon, Wed · 4:00 PM",room:"Room 1"});setOpen(false)}
 return <div><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><h1 style={{margin:0,fontSize:28}}>Classes</h1><p style={{color:"#77758A",fontSize:13}}>Individual and group learning spaces</p></div><button className="btn-primary" onClick={()=>setOpen(true)}><Plus size={16} style={{verticalAlign:"middle",marginRight:5}}/>Create class</button></div>
 <div style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:14,marginTop:18}}>{s.classes.map(c=>{const tutor=s.tutors.find(t=>t.id===c.tutorId);const count=s.enrollments.filter(e=>e.classId===c.id&&e.status==="Active").length;return <div className="card" key={c.id} style={{padding:18}}><div style={{display:"flex",justifyContent:"space-between"}}><span className="badge">{c.subject}</span><span className="badge success">{c.status}</span></div><h3 style={{margin:"14px 0 4px"}}>{c.name}</h3><div style={{fontSize:13,color:"#77758A"}}>{tutor?.name}</div><div style={{borderTop:"1px solid #efedf5",marginTop:16,paddingTop:12,display:"flex",justifyContent:"space-between",fontSize:12}}><span><Users size={14} style={{verticalAlign:"middle",marginRight:5}}/>{count}/{c.capacity} students</span><b>₹{(c.feePaise/100).toLocaleString("en-IN")}/mo</b></div></div>})}</div>
 {open&&<div style={{position:"fixed",inset:0,background:"rgba(23,27,44,.42)",zIndex:60,display:"grid",placeItems:"center"}}><div className="card" style={{width:420,padding:22}}><h2 style={{marginTop:0}}>Create class</h2><input className="field" placeholder="Class name" value={name} onChange={e=>setName(e.target.value)}/><div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:14}}><button className="btn-secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="btn-primary" onClick={add}>Create</button></div></div></div>}
 </div>
}
