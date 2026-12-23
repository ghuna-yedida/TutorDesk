"use client";

import { useState, type FormEvent } from "react";
import { Plus, RotateCcw, Search, UserCheck, UserMinus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import type { StudentStatus } from "@/types";
import {
  AvatarChip,
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";
import { GlassModal } from "@/components/ui/GlassModal";

export default function Students() {
  const s = useAppStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | StudentStatus>("All");
  const [open, setOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "Bengaluru",
    status: "Active" as StudentStatus,
  });

  const filtered = s.students.filter((student) => {
    const matchesQuery =
      !query.trim() ||
      student.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      student.email.toLowerCase().includes(query.trim().toLowerCase()) ||
      student.id.toLowerCase().includes(query.trim().toLowerCase());
    const matchesStatus = statusFilter === "All" || student.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const activeCount = s.students.filter((x) => x.status === "Active").length;
  const onHoldCount = s.students.filter((x) => x.status === "On Hold").length;
  const withdrawnCount = s.students.filter((x) => x.status === "Withdrawn").length;

  function resetModal() {
    setForm({ name: "", phone: "", email: "", address: "Bengaluru", status: "Active" });
    setFormError(null);
    setOpen(false);
  }

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    const trimmedName = form.name.trim();
    if (trimmedName.length < 2) {
      setFormError("Please enter the student's full name (at least 2 characters).");
      return;
    }
    const initials = trimmedName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    s.addStudent({
      id: `STU-${Date.now()}`,
      name: trimmedName,
      initials,
      dob: "2012-01-01",
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim() || "Bengaluru",
      admissionDate: "2026-12-19",
      status: form.status,
      guardianIds: [],
      notes: "",
    });
    toast.success(`Added ${trimmedName} to students`);
    resetModal();
  }

  return (
    <div>
      <PageHeader
        eyebrow="Directory"
        title="Students"
        description="Manage admissions, guardian links, statuses, and enrolments."
        actions={
          <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add student
          </button>
        }
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Total"
          value={s.students.length}
          meta="Student records in workspace"
          icon={<Users size={17} />}
          tone="blue"
        />
        <GlassStatCard
          kicker="Active"
          value={activeCount}
          meta="Currently enrolled or active"
          icon={<UserCheck size={17} />}
          tone="green"
        />
        <GlassStatCard
          kicker="On Hold"
          value={onHoldCount}
          meta="Temporarily paused admissions"
          icon={<Users size={17} />}
          tone="gold"
        />
        <GlassStatCard
          kicker="Withdrawn"
          value={withdrawnCount}
          meta="Archived / reactivatable"
          icon={<UserMinus size={17} />}
          tone="indigo"
        />
      </div>

      <GlassCard>
        <div className="toolbar">
          <div className="search-field-wrap">
            <Search size={15} className="search-field-icon" />
            <input
              className="field"
              aria-label="Filter students"
              placeholder="Search by name, email or ID…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            className="field filter-select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as "All" | StudentStatus)}
          >
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="On Hold">On Hold</option>
            <option value="Admitted">Admitted</option>
            <option value="Enquiry">Enquiry</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>
          <span className="badge">{filtered.length} shown</span>
        </div>

        {filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Guardian</th>
                  <th>Admission</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student) => {
                  const guardian = s.guardians.find((g) => g.studentIds.includes(student.id));
                  const enrolledCount = s.enrollments.filter(
                    (e) => e.studentId === student.id && e.status === "Active",
                  ).length;
                  return (
                    <tr key={student.id}>
                      <td>
                        <div className="cell-primary">
                          <AvatarChip
                            initials={student.initials}
                            tone={student.status === "Withdrawn" ? "indigo" : "blue"}
                          />
                          <div>
                            <span className="cell-title">{student.name}</span>
                            <span className="cell-sub">
                              {student.email || student.phone || "No contact added"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="num">
                        <span className="cell-sub" style={{ color: "var(--text-secondary)" }}>
                          {student.id}
                        </span>
                      </td>
                      <td>
                        <span className="cell-title" style={{ fontWeight: 500, fontSize: 13 }}>
                          {guardian?.name || "Not linked"}
                        </span>
                        <span className="cell-sub">
                          {enrolledCount} active class{enrolledCount === 1 ? "" : "es"}
                        </span>
                      </td>
                      <td className="num">{student.admissionDate}</td>
                      <td>
                        <span
                          className={`badge ${
                            student.status === "Active"
                              ? "success"
                              : student.status === "Withdrawn"
                                ? "danger"
                                : "warning"
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          aria-label={`More actions for ${student.name}`}
                          onClick={() => {
                            if (student.status === "Withdrawn") {
                              s.updateStudent({ ...student, status: "Active" });
                              toast.success(`Reactivated ${student.name}`);
                            } else {
                              s.withdrawStudent(student.id);
                              toast.info(`Marked ${student.name} as Withdrawn`);
                            }
                          }}
                        >
                          {student.status === "Withdrawn" ? (
                            <>
                              <RotateCcw size={13} /> Reactivate
                            </>
                          ) : (
                            <>
                              <UserMinus size={13} /> Withdraw
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<Users size={22} />}
            title="No matching students"
            description="Try adjusting your search or status filter, or add a new student admission."
            action={
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("All");
                }}
              >
                Clear filters
              </button>
            }
          />
        )}
      </GlassCard>

      <GlassModal
        open={open}
        onClose={resetModal}
        title="Add student"
        description="Create a new synthetic student record inside your local workspace."
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={resetModal}>
              Cancel
            </button>
            <button type="submit" form="add-student-form" className="btn-primary">
              Add student
            </button>
          </>
        }
      >
        <form id="add-student-form" className="form-grid" onSubmit={handleAdd} noValidate>
          <div>
            <label className="field-label" htmlFor="stu-name">
              Full name *
            </label>
            <input
              id="stu-name"
              className="field"
              placeholder="Full name"
              value={form.name}
              onChange={(event) => {
                setForm({ ...form, name: event.target.value });
                if (formError) setFormError(null);
              }}
            />
            {formError && <p className="field-error">{formError}</p>}
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="stu-phone">
                Phone
              </label>
              <input
                id="stu-phone"
                className="field"
                placeholder="Phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="stu-email">
                Email
              </label>
              <input
                id="stu-email"
                type="email"
                className="field"
                placeholder="Email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="stu-status">
                Status
              </label>
              <select
                id="stu-status"
                className="field"
                value={form.status}
                onChange={(event) =>
                  setForm({ ...form, status: event.target.value as StudentStatus })
                }
              >
                <option value="Active">Active</option>
                <option value="Admitted">Admitted</option>
                <option value="Enquiry">Enquiry</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="stu-address">
                Location
              </label>
              <input
                id="stu-address"
                className="field"
                placeholder="Address"
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
              />
            </div>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}
