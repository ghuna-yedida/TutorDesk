"use client";
import { Megaphone } from "lucide-react";

export default function Announcements() {
  const items = [
    { title: "Winter term timetable updated", body: "The December schedule is now available. Please review your assigned sessions.", date: "19 Dec" },
    { title: "Term 1 results published", body: "Term assessment results are available in the examinations section.", date: "18 Dec" },
    { title: "Fee reminder", body: "December fee obligations will be due at the end of the month.", date: "16 Dec" },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 28, margin: "0 0 4px" }}>Announcements</h1>
      <p style={{ color: "#77758A", fontSize: 13 }}>Updates for your organisation</p>
      <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
        {items.map((item, index) => (
          <div className="card" key={item.title} style={{ padding: 18, display: "flex", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: index === 0 ? "#F1EFFF" : "#FFF4D9", color: index === 0 ? "#6D5DFB" : "#A16A13", display: "grid", placeItems: "center" }}>
              <Megaphone size={20} />
            </div>
            <div style={{ flex: 1 }}>
              <b>{item.title}</b>
              <p style={{ fontSize: 13, color: "#77758A", margin: "5px 0" }}>{item.body}</p>
            </div>
            <span style={{ fontSize: 12, color: "#77758A" }}>{item.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
