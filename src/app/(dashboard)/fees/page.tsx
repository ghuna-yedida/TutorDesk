"use client";

import { useState } from "react";
import { CheckCircle2, Download, IndianRupee, Receipt, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import type { Payment } from "@/types";
import {
  AvatarChip,
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";

function fmt(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export default function Fees() {
  const s = useAppStore();
  const [studentId, setStudentId] = useState(s.selectedStudentId);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<Payment["method"]>("UPI");
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const scopedObligations = s.obligations.filter((o) =>
    s.role === "parent" || s.role === "student" ? o.studentId === s.selectedStudentId : true,
  );
  const scopedPayments = s.payments.filter((p) =>
    s.role === "parent" || s.role === "student" ? p.studentId === s.selectedStudentId : true,
  );

  const totalDue = scopedObligations.reduce((sum, o) => sum + o.amountPaise, 0);
  const totalPaid = scopedObligations.reduce((sum, o) => sum + o.paidPaise, 0);
  const totalOutstanding = Math.max(0, totalDue - totalPaid);
  const selectedOutstanding = s.obligations
    .filter((o) => o.studentId === studentId)
    .reduce((sum, o) => sum + Math.max(0, o.amountPaise - o.paidPaise), 0);

  function record() {
    const parsedRupees = Number(amount);
    if (!Number.isFinite(parsedRupees) || parsedRupees <= 0) {
      setMessage({ text: "Enter a valid payment amount.", isError: true });
      return;
    }
    const err = s.recordPayment(studentId, Math.round(parsedRupees * 100), method);
    if (err) {
      setMessage({ text: err, isError: true });
      toast.error(err);
      return;
    }
    setMessage({ text: "Payment recorded and receipt created.", isError: false });
    toast.success(`Recorded ${method} payment of ₹${parsedRupees.toLocaleString("en-IN")}`);
    setAmount("");
  }

  function exportCsv() {
    const rows = [
      "Student,Period,Due INR,Paid INR,Balance INR,Status",
      ...scopedObligations.map((o) => {
        const studentName = s.students.find((x) => x.id === o.studentId)?.name || "";
        return `"${studentName}",${o.period},${o.amountPaise / 100},${o.paidPaise / 100},${(o.amountPaise - o.paidPaise) / 100},${o.status}`;
      }),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tutordesk-fees.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exported fee statement CSV");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Finance"
        title="Fee management"
        description="Monthly obligations, partial payments, allocations, and downloadable statements."
        actions={
          <button type="button" className="btn-secondary" onClick={exportCsv}>
            <Download size={15} /> Export CSV
          </button>
        }
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Total Billed"
          value={fmt(totalDue)}
          meta={`${scopedObligations.length} obligation(s)`}
          icon={<Wallet size={17} />}
          tone="blue"
        />
        <GlassStatCard
          kicker="Collected"
          value={fmt(totalPaid)}
          meta={totalDue ? `${Math.round((totalPaid / totalDue) * 100)}% collected` : "0% collected"}
          icon={<CheckCircle2 size={17} />}
          tone="green"
        />
        <GlassStatCard
          kicker="Outstanding"
          value={fmt(totalOutstanding)}
          meta={`${scopedObligations.filter((o) => o.status === "Overdue").length} overdue`}
          icon={<IndianRupee size={17} />}
          tone="gold"
        />
      </div>

      {s.role === "owner" && (
        <GlassCard className="mb-4">
          <div style={{ marginBottom: 12 }}>
            <span className="panel-kicker">Record Payment</span>
            <h2 style={{ margin: "2px 0 0" }}>Allocate to oldest open obligation</h2>
          </div>

          <div className="fee-entry-grid">
            <div>
              <label className="field-label" htmlFor="fee-student">
                Student
              </label>
              <select
                id="fee-student"
                className="field"
                value={studentId}
                onChange={(event) => {
                  setStudentId(event.target.value);
                  setMessage(null);
                }}
              >
                {s.students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="field-label">Outstanding</span>
              <div
                className="field num"
                style={{ display: "flex", alignItems: "center", fontWeight: 700 }}
              >
                {fmt(selectedOutstanding)}
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="fee-amount">
                Payment amount (₹)
              </label>
              <input
                id="fee-amount"
                className="field"
                type="number"
                min="1"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="₹0"
              />
            </div>

            <div>
              <label className="field-label" htmlFor="fee-method">
                Method
              </label>
              <select
                id="fee-method"
                className="field"
                value={method}
                onChange={(event) => setMethod(event.target.value as Payment["method"])}
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>

            <button type="button" className="btn-primary" onClick={record}>
              Record payment
            </button>
          </div>

          {message && (
            <p
              role="status"
              style={{
                marginTop: 12,
                marginBottom: 0,
                fontSize: 12.5,
                fontWeight: 600,
                color: message.isError ? "var(--danger)" : "var(--success)",
              }}
            >
              {message.text}
            </p>
          )}
        </GlassCard>
      )}

      <div className="dashboard-middle-grid" style={{ alignItems: "start" }}>
        <GlassCard>
          <div style={{ marginBottom: 12 }}>
            <span className="panel-kicker">Ledger</span>
            <h2 style={{ margin: "2px 0 0" }}>Monthly fee obligations</h2>
          </div>

          {scopedObligations.length > 0 ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Period</th>
                    <th>Due</th>
                    <th>Paid</th>
                    <th>Balance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {scopedObligations.map((obligation) => {
                    const student = s.students.find((x) => x.id === obligation.studentId);
                    const balance = obligation.amountPaise - obligation.paidPaise;
                    return (
                      <tr key={obligation.id}>
                        <td>
                          <div className="cell-primary">
                            <AvatarChip initials={student?.initials || "TD"} size="sm" />
                            <span className="cell-title">{student?.name || "Student"}</span>
                          </div>
                        </td>
                        <td className="num">{obligation.period}</td>
                        <td className="num">{fmt(obligation.amountPaise)}</td>
                        <td className="num">{fmt(obligation.paidPaise)}</td>
                        <td className="num">
                          <strong>{fmt(balance)}</strong>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              obligation.status === "Paid"
                                ? "success"
                                : obligation.status === "Overdue"
                                  ? "danger"
                                  : "warning"
                            }`}
                          >
                            {obligation.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<Wallet size={22} />}
              title="No fee obligations found"
              description="Fee obligations will appear here once assigned."
            />
          )}
        </GlassCard>

        <GlassCard>
          <div style={{ marginBottom: 12 }}>
            <span className="panel-kicker">Receipts</span>
            <h2 style={{ margin: "2px 0 0" }}>Recent payments</h2>
          </div>

          {scopedPayments.length > 0 ? (
            <div className="payment-list">
              {scopedPayments.slice(0, 8).map((payment) => {
                const payer = s.students.find((x) => x.id === payment.studentId);
                return (
                  <div className="payment-row" key={payment.id}>
                    <span className="payment-avatar">{payer?.initials || "TD"}</span>
                    <div className="payment-info">
                      <strong>{payer?.name || "Student"}</strong>
                      <span>
                        {payment.method} · {payment.date} · {payment.id}
                      </span>
                    </div>
                    <strong className="payment-amount">+{fmt(payment.amountPaise)}</strong>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Receipt size={20} />}
              title="No payments recorded"
              description="Payments recorded for this scope will appear here."
            />
          )}
        </GlassCard>
      </div>
    </div>
  );
}
