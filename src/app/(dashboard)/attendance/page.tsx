"use client";
import { useState } from "react";
import { useAppStore } from "@/stores/app-store";
export default function Attendance(){
 const s=useAppStore();const [classId,setClassId]=useState(s.classes[0].id);const [saved,setSaved]=useState(false);
 const students=s.enrollments.filter(e=>e.classId===classId&&e.status==="Active").map(e=>s.students.find(x=>x.id===e.studentId)).filter(Boolean);
 const [statuses,setStatuses]=useState<Record<string,"Present"|"Absent"|"Late"|"Excused">>({});
 function save(){s.saveAttendance(`SES-${classId}-LIVE`,students.map(x=>({studentId:x!.id,status:statuses[x!.id]||"Present"})));setSaved(true)}
 if(s.role==="student"){return <div><div className="page-heading"><h1>My attendance</h1><p>Current term attendance records</p></div><div className="card" style={{padding:18}}><div className="table-wrap"><table className="table"><thead><tr><th>Date</th><th>Session</th><th>Status</th></tr></thead><tbody>{s.attendance.filter(a=>a.studentId===s.selectedStudentId).slice(0,12).map(a=><tr key={a.id}><td>{a.date}</td><td>{a.sessionId}</td><td><span className={`badge ${a.status==="Present"?"success":a.status==="Absent"?"danger":"warning"}`}>{a.status}</span></td></tr>)}</tbody></table></div></div></div>}
 return <div><div className="page-heading"><h1>Attendance</h1><p>Mark and review session attendance</p></div><div style={{display:"flex",gap:10,margin:"16px 0"}}><select className="field" style={{maxWidth:300}} value={classId} onChange={e=>setClassId(e.target.value)}>{s.classes.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select><button className="btn-primary" onClick={save}>Save attendance</button>{saved&&<span style={{alignSelf:"center",color:"var(--success)",fontSize:13,fontWeight:700}}>Attendance saved</span>}</div>
 <div className="card" style={{padding:16}}><div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Present</th><th>Absent</th><th>Late</th><th>Excused</th></tr></thead><tbody>{students.map(x=><tr key={x!.id}><td><b>{x!.name}</b></td>{(["Present","Absent","Late","Excused"] as const).map(st=><td key={st}><input aria-label={`${x!.name} ${st}`} type="radio" name={x!.id} checked={(statuses[x!.id]||"Present")===st} onChange={()=>setStatuses(v=>({...v,[x!.id]:st}))}/></td>)}</tr>)}</tbody></table></div></div></div>
}
