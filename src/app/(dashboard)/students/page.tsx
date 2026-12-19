"use client";

import { useState } from "react";
import { useAppStore } from "@/stores/app-store";
import { MoreHorizontal, Plus, Search, UserRound } from "lucide-react";

export default function Students() {
  const s = useAppStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    status: "Active" as const,
  });

  const filtered = s.students.filter(
    (student) =>
      student.name.toLowerCase().includes(q.toLowerCase()) &&
      (status === "All statuses" || student.status === status),
  );

  function add() {
    if (!form.name.trim()) return;
    s.addStudent({
      id: `STU-${Date.now()}`,
      name: form.name.trim(),
      initials: form.name
        .trim()
        .split(" ")
        .map((word) => word[0])
        .join("")
        .slice(0, 2),
      dob: "2012-01-01",
      phone: form.phone,
      email: form.email,
      address: "Bengaluru",
      admissionDate: "2026-12-19",
      status: form.status,
      guardianIds: [],
      notes: "",
    });
    setForm({ name: "", phone: "", email: "", status: "Active" });
    setOpen(false);
  }

  return (
    <div>
      <div className="page-heading page-heading-row">
        <div>
          <h1>Students</h1>
          <p>Manage admissions, records and enrolments</p>
        </div>
        <button className="btn-premium" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add student
        </button>
      </div>

      <div className="student-summary metric-grid">
        <div className="card summary-item">
          <small>Total students</small>
          <b>{s.students.length}</b>
        </div>
        <div className="card summary-item">
          <small>Active</small>
          <b>{s.students.filter((x) => x.status === "Active").length}</b>
        </div>
        <div className="card summary-item">
          <small>On hold</small>
          <b>{s.students.filter((x) => x.status === "On Hold").length}</b>
        </div>
        <div className="card summary-item">
          <small>Withdrawn</small>
          <b>{s.students.filter((x) => x.status === "Withdrawn").length}</b>
        </div>
      </div>

      <div className="card student-table-card">
        <div className="filter-row">
          <label className="search-field">
            <Search size={16} />
            <input
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Search students…"
              aria-label="Search students"
            />
          </label>
          <select
            className="field status-filter"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter by student status"
          >
            <option>All statuses</option>
            <option>Active</option>
            <option>On Hold</option>
            <option>Withdrawn</option>
          </select>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Guardian</th>
                <th>Admission</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => {
                const guardian = s.guardians.find((g) =>
                  g.studentIds.includes(student.id),
                );
                return (
                  <tr key={student.id}>
                    <td>
                      <div className="student-cell">
                        <span className="student-avatar">
                          {student.initials}
                        </span>
                        <span>
                          <b>{student.name}</b>
                          <small>{student.email}</small>
                        </span>
                      </div>
                    </td>
                    <td>{student.id}</td>
                    <td>{guardian?.name || "Not linked"}</td>
                    <td>{student.admissionDate}</td>
                    <td>
                      <span
                        className={`badge ${student.status === "Active" ? "success" : student.status === "Withdrawn" ? "danger" : "warning"}`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="row-action"
                        aria-label={
                          student.status === "Withdrawn"
                            ? `Reactivate ${student.name}`
                            : `Withdraw ${student.name}`
                        }
                        onClick={() =>
                          student.status === "Withdrawn"
                            ? s.updateStudent({ ...student, status: "Active" })
                            : setConfirmId(student.id)
                        }
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="empty-state">
              <UserRound size={26} />
              <b>No students found</b>
              <span>Try a different search or status filter.</span>
            </div>
          )}
        </div>
      </div>

      {open && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onMouseDown={() => setOpen(false)}
        >
          <div
            className="dialog-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-student-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="dialog-heading">
              <div>
                <span>Student record</span>
                <h2 id="add-student-title">Add student</h2>
              </div>
              <button aria-label="Close" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            <div className="dialog-form">
              <label>
                Full name
                <input
                  className="field"
                  autoFocus
                  placeholder="Student name"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                />
              </label>
              <label>
                Phone
                <input
                  className="field"
                  placeholder="+91 98..."
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                />
              </label>
              <label>
                Email
                <input
                  className="field"
                  type="email"
                  placeholder="student@example.in"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                />
              </label>
              <div className="dialog-actions">
                <button
                  className="btn-secondary"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn-primary"
                  disabled={!form.name.trim()}
                  onClick={add}
                >
                  <Plus size={15} /> Add student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {confirmId && (
        <div
          className="dialog-backdrop"
          role="presentation"
          onMouseDown={() => setConfirmId(null)}
        >
          <div
            className="dialog-card confirm-card"
            role="alertdialog"
            aria-modal="true"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2>Withdraw student?</h2>
            <p>
              This marks the student as withdrawn and completes active
              enrolments.
            </p>
            <div className="dialog-actions">
              <button
                className="btn-secondary"
                onClick={() => setConfirmId(null)}
              >
                Cancel
              </button>
              <button
                className="danger-button"
                onClick={() => {
                  s.withdrawStudent(confirmId);
                  setConfirmId(null);
                }}
              >
                Withdraw student
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .student-summary{margin-bottom:14px}.summary-item{height:74px;padding:13px 16px;display:flex;flex-direction:column;justify-content:center}.summary-item small{color:var(--text-secondary);font-size:11}.summary-item b{font-size:22;margin-top:4}
        .student-table-card{padding:16px}.filter-row{display:flex;gap:10;margin-bottom:12}.search-field{position:relative;flex:1;max-width:360px;height:42px;border:1px solid var(--border-strong);border-radius:10px;background:var(--surface);display:flex;align-items:center;gap:8;padding:0 11px;color:var(--text-tertiary)}.search-field:focus-within{border-color:var(--primary);box-shadow:var(--focus-ring)}.search-field input{width:100%;border:0;outline:none;background:transparent;color:var(--text-primary)}.search-field input::placeholder{color:var(--text-tertiary)}.status-filter{width:150px}
        .student-cell{display:flex;align-items:center;gap:10}.student-avatar{width:38px;height:38px;border-radius:50%;background:var(--primary-subtle);color:var(--primary);display:grid;place-items:center;font-size:11;font-weight:850}.student-cell>span:last-child{display:flex;flex-direction:column}.student-cell small{font-size:11;color:var(--text-secondary);margin-top:3px}.row-action{width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:var(--text-secondary);display:grid;place-items:center}.row-action:hover{background:var(--background);color:var(--primary)}
        .empty-state{min-height:180px;color:var(--text-secondary);display:flex;flex-direction:column;align-items:center;justify-content:center}.empty-state b{color:var(--text-primary);margin-top:8}.empty-state span{font-size:12;margin-top:4}
        .dialog-backdrop{position:fixed;z-index:70;inset:0;background:rgba(9,10,18,.48);backdrop-filter:blur(4px);display:grid;place-items:center;padding:20px}.dialog-card{width:min(480px,100%);max-height:calc(100vh - 40px);overflow-y:auto;border:1px solid var(--border);border-radius:18px;background:var(--surface-elevated);box-shadow:var(--shadow-lg);padding:22px}.dialog-heading{display:flex;justify-content:space-between;align-items:flex-start}.dialog-heading span{color:var(--primary);font-size:10;font-weight:850;text-transform:uppercase;letter-spacing:.12em}.dialog-heading h2{margin:5px 0 18px;font-size:22}.dialog-heading button{width:34px;height:34px;border:1px solid var(--border);border-radius:9px;background:var(--surface);color:var(--text-secondary);font-size:20}.dialog-form{display:grid;gap:12}.dialog-form label{display:grid;gap:6;font-size:12;font-weight:750}.dialog-actions{display:flex;justify-content:flex-end;gap:8;margin-top:8}.confirm-card{width:min(420px,100%)}.confirm-card h2{margin:0}.confirm-card p{color:var(--text-secondary);font-size:13;line-height:1.6}.danger-button{min-height:40px;border:1px solid var(--error);border-radius:10px;background:var(--error);color:#fff;padding:9px 14px;font-weight:750}
        @media(max-width:640px){.student-summary{grid-template-columns:1fr 1fr}.summary-item{height:68px}.filter-row{align-items:stretch}.search-field{max-width:none}.status-filter{width:130px}.student-table-card{padding:10px}.dialog-backdrop{align-items:end;padding:10px}.dialog-card{border-radius:18px 18px 12px 12px}}
      `}</style>
    </div>
  );
}
