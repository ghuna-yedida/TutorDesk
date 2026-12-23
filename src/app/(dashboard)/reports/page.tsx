"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, ClipboardCheck, Download, IndianRupee, School, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import { GlassCard, GlassStatCard, PageHeader } from "@/components/ui/GlassPrimitives";

export default function Reports() {
  const s = useAppStore();

  const totalCollected = s.payments.reduce((sum, p) => sum + p.amountPaise, 0);
  const outstanding = s.obligations.reduce(
    (sum, o) => sum + Math.max(0, o.amountPaise - o.paidPaise),
    0,
  );
  const absentCount = s.attendance.filter((a) => a.status === "Absent").length;
  const absentRate = s.attendance.length
    ? ((absentCount / s.attendance.length) * 100).toFixed(1)
    : "0.0";
  const avgScore = s.results.length
    ? (s.results.reduce((sum, r) => sum + r.percentage, 0) / s.results.length).toFixed(1)
    : "0.0";

  const statusBreakdown = ["Paid", "Partially Paid", "Pending", "Overdue"].map((status) => ({
    status,
    count: s.obligations.filter((o) => o.status === status).length,
  }));

  function exportCsv() {
    const rows = [
      "Student,Status,Fees Due INR,Fees Paid INR",
      ...s.obligations.map((o) => {
        const student = s.students.find((x) => x.id === o.studentId);
        return `"${student?.name || ""}",${o.status},${(o.amountPaise - o.paidPaise) / 100},${o.paidPaise / 100}`;
      }),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tutordesk-fees.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Downloaded tutordesk-fees.csv");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Reports"
        description="Live operational and academic metrics computed directly from workspace records."
        actions={
          <button type="button" className="btn-primary" onClick={exportCsv}>
            <Download size={15} /> Export fee report
          </button>
        }
      />

      <div className="stat-grid stagger-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
        <GlassStatCard
          kicker="Student Enrolment"
          value={`${s.students.length}`}
          meta={`${s.students.filter((x) => x.status === "Active").length} active records`}
          icon={<Users size={17} />}
          tone="blue"
        />
        <GlassStatCard
          kicker="Attendance Absence Rate"
          value={`${absentRate}%`}
          meta={`${absentCount} absent out of ${s.attendance.length} records`}
          icon={<ClipboardCheck size={17} />}
          tone="indigo"
        />
        <GlassStatCard
          kicker="Fee Collection"
          value={`₹${(totalCollected / 100).toLocaleString("en-IN")}`}
          meta={`${s.payments.length} recorded payments`}
          icon={<IndianRupee size={17} />}
          tone="green"
        />
        <GlassStatCard
          kicker="Outstanding Balance"
          value={`₹${(outstanding / 100).toLocaleString("en-IN")}`}
          meta="Remaining unpaid obligations"
          icon={<Wallet size={17} />}
          tone="gold"
        />
        <GlassStatCard
          kicker="Tutor Workload"
          value={`${s.classes.length} classes`}
          meta={`Across ${s.tutors.length} tutors`}
          icon={<School size={17} />}
          tone="blue"
        />
        <GlassStatCard
          kicker="Academic Performance"
          value={`${avgScore}%`}
          meta={`Average across ${s.results.length} results`}
          icon={<Award size={17} />}
          tone="green"
        />
      </div>

      <GlassCard>
        <div style={{ marginBottom: 14 }}>
          <span className="panel-kicker">Fee Breakdown</span>
          <h2 style={{ margin: "2px 0 0" }}>Obligations by status</h2>
        </div>
        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusBreakdown}>
              <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="status"
                tick={{ fill: "var(--text-tertiary)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "var(--text-tertiary)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--glass-tooltip)",
                  border: "1px solid var(--glass-border)",
                  borderRadius: 10,
                  color: "var(--text-primary)",
                }}
              />
              <Bar dataKey="count" name="Obligations" fill="var(--chart-gold)" radius={[8, 8, 0, 0]} maxBarSize={56} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
}
