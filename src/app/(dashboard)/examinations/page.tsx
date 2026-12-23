"use client";

import { useState } from "react";
import { Award, CalendarDays, CheckCircle2, FileCheck2 } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import {
  AvatarChip,
  EmptyState,
  GlassCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";

export default function Examinations() {
  const s = useAppStore();
  const [selected, setSelected] = useState(s.exams[0]?.id || "");
  const exam = s.exams.find((e) => e.id === selected);
  const canManage = s.role === "owner" || s.role === "tutor";

  const examResults = exam
    ? s.results
        .filter((r) => r.examId === exam.id)
        .filter((r) =>
          s.role === "student" || s.role === "parent" ? r.studentId === s.selectedStudentId : true,
        )
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Academics"
        title="Examinations & results"
        description="Assessments, subject marks, grades, and published report cards."
      />

      <div className="exam-split">
        <GlassCard>
          <span className="panel-kicker" style={{ display: "block", marginBottom: 10 }}>
            Assessments
          </span>
          {s.exams.length > 0 ? (
            s.exams.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`exam-item ${selected === item.id ? "active" : ""}`}
                onClick={() => setSelected(item.id)}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 6, width: "100%" }}>
                  <strong style={{ fontSize: 13.5, color: "var(--text-primary)" }}>{item.title}</strong>
                  <span className={`badge ${item.published ? "success" : "warning"}`}>
                    {item.published ? "Published" : "Draft"}
                  </span>
                </div>
                <span
                  className="cell-sub"
                  style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
                >
                  <CalendarDays size={12} /> {item.date}
                </span>
              </button>
            ))
          ) : (
            <EmptyState
              icon={<FileCheck2 size={20} />}
              title="No exams"
              description="Scheduled exams will appear here."
            />
          )}
        </GlassCard>

        <GlassCard>
          {exam ? (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 16,
                }}
              >
                <div>
                  <span className="panel-kicker">Report Card</span>
                  <h2 style={{ margin: "3px 0 4px" }}>{exam.title}</h2>
                  <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-tertiary)" }}>
                    {exam.subjects.map((sub) => `${sub.name} (${sub.maxMarks})`).join(" · ")}
                  </p>
                </div>
                {canManage && (
                  <button
                    type="button"
                    className={exam.published ? "btn-secondary" : "btn-primary"}
                    disabled={exam.published}
                    onClick={() => {
                      s.publishExam(exam.id);
                      toast.success(`Published results for ${exam.title}`);
                    }}
                  >
                    <CheckCircle2 size={15} />
                    {exam.published ? "Published" : "Publish results"}
                  </button>
                )}
              </div>

              {exam.published || canManage ? (
                examResults.length > 0 ? (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          {exam.subjects.map((sub) => (
                            <th key={sub.name}>{sub.name}</th>
                          ))}
                          <th>Percentage</th>
                          <th>Grade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {examResults.map((result) => {
                          const student = s.students.find((x) => x.id === result.studentId);
                          return (
                            <tr key={result.id}>
                              <td>
                                <div className="cell-primary">
                                  <AvatarChip initials={student?.initials || "TD"} size="sm" tone="indigo" />
                                  <span className="cell-title">{student?.name || "Student"}</span>
                                </div>
                              </td>
                              {exam.subjects.map((sub) => (
                                <td key={sub.name} className="num">
                                  {result.marks[sub.name] ?? "—"} / {sub.maxMarks}
                                </td>
                              ))}
                              <td className="num">
                                <strong>{result.percentage.toFixed(1)}%</strong>
                              </td>
                              <td>
                                <span
                                  className={`badge ${
                                    result.grade === "A+" || result.grade === "A"
                                      ? "success"
                                      : result.grade === "B"
                                        ? "info"
                                        : "warning"
                                  }`}
                                >
                                  <Award size={12} /> {result.grade}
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
                    icon={<Award size={22} />}
                    title="No results recorded"
                    description="No marks are available for your current view yet."
                  />
                )
              ) : (
                <EmptyState
                  icon={<FileCheck2 size={22} />}
                  title="Results not published yet"
                  description="Unpublished assessment marks stay hidden until your tutor or administrator publishes them."
                />
              )}
            </>
          ) : (
            <EmptyState
              icon={<FileCheck2 size={22} />}
              title="Select an examination"
              description="Choose an assessment from the list to inspect marks and grades."
            />
          )}
        </GlassCard>
      </div>
    </div>
  );
}
