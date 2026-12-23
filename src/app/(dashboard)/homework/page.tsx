"use client";

import { useState, type FormEvent } from "react";
import { BookOpen, CalendarDays, CheckCircle2, MessageSquare, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/stores/app-store";
import {
  EmptyState,
  GlassCard,
  GlassStatCard,
  PageHeader,
} from "@/components/ui/GlassPrimitives";
import { GlassModal } from "@/components/ui/GlassModal";

export default function Homework() {
  const s = useAppStore();
  const [publishOpen, setPublishOpen] = useState(false);
  const [submitHomeworkId, setSubmitHomeworkId] = useState<string | null>(null);
  const [reviewSubmissionId, setReviewSubmissionId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [classId, setClassId] = useState(s.classes[0]?.id || "");
  const [dueDate, setDueDate] = useState("2026-12-24");
  const [publishError, setPublishError] = useState<string | null>(null);

  const [responseText, setResponseText] = useState("");
  const [feedbackText, setFeedbackText] = useState("");

  const canManage = s.role === "owner" || s.role === "tutor";
  const studentClassIds = new Set(
    s.enrollments
      .filter((e) => e.studentId === s.selectedStudentId && e.status === "Active")
      .map((e) => e.classId),
  );
  const visibleHomework =
    s.role === "tutor"
      ? s.homework.filter((hw) => s.classes.some((c) => c.id === hw.classId && c.tutorId === "T-001"))
      : s.role === "student" || s.role === "parent"
        ? s.homework.filter((hw) => studentClassIds.has(hw.classId))
        : s.homework;

  function handlePublish(event: FormEvent) {
    event.preventDefault();
    if (title.trim().length < 2) {
      setPublishError("Please enter a homework title.");
      return;
    }
    s.publishHomework({
      id: `HW-${Date.now()}`,
      title: title.trim(),
      classId: classId || s.classes[0]?.id || "CLS-001",
      description: description.trim() || "Complete the assigned work.",
      dueDate: dueDate || "2026-12-24",
      status: "Published",
    });
    toast.success(`Published "${title.trim()}"`);
    setTitle("");
    setDescription("");
    setPublishError(null);
    setPublishOpen(false);
  }

  function handleSubmitWork(event: FormEvent) {
    event.preventDefault();
    if (!submitHomeworkId) return;
    s.submitHomework({
      id: `SUB-${Date.now()}`,
      homeworkId: submitHomeworkId,
      studentId: s.selectedStudentId,
      response: responseText.trim() || "Submitted response from the student portal.",
      status: "Submitted",
      feedback: "",
      submittedAt: "2026-12-19",
    });
    toast.success("Homework submitted");
    setResponseText("");
    setSubmitHomeworkId(null);
  }

  function handleReview(event: FormEvent) {
    event.preventDefault();
    if (!reviewSubmissionId) return;
    s.reviewSubmission(reviewSubmissionId, feedbackText.trim() || "Reviewed — good effort.");
    toast.success("Submission feedback saved");
    setFeedbackText("");
    setReviewSubmissionId(null);
  }

  const reviewedCount = s.submissions.filter((sub) => sub.status === "Reviewed").length;

  return (
    <div>
      <PageHeader
        eyebrow="Assignments"
        title="Homework"
        description="Publish class assignments, collect student responses, and share feedback."
        actions={
          canManage && (
            <button type="button" className="btn-primary" onClick={() => setPublishOpen(true)}>
              <Plus size={16} /> Publish homework
            </button>
          )
        }
      />

      <div className="stat-grid stagger-grid">
        <GlassStatCard
          kicker="Assignments"
          value={visibleHomework.length}
          meta="Visible for your role"
          icon={<BookOpen size={17} />}
          tone="blue"
        />
        <GlassStatCard
          kicker="Reviewed"
          value={reviewedCount}
          meta={`${s.submissions.length} total submissions`}
          icon={<CheckCircle2 size={17} />}
          tone="green"
        />
      </div>

      {visibleHomework.length > 0 ? (
        <div style={{ display: "grid", gap: 12 }} className="stagger-grid">
          {visibleHomework.map((hw) => {
            const room = s.classes.find((x) => x.id === hw.classId);
            const sub = s.submissions.find((x) => x.homeworkId === hw.id);
            const ownSub = s.submissions.find(
              (x) => x.homeworkId === hw.id && x.studentId === s.selectedStudentId,
            );
            return (
              <GlassCard key={hw.id} hover>
                <div
                  style={{
                    display: "flex",
                    gap: 14,
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flex: 1, minWidth: 240 }}>
                    <span className="stat-icon stat-icon-gold" style={{ width: 44, height: 44, borderRadius: 13 }}>
                      <BookOpen size={19} />
                    </span>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <strong style={{ fontSize: 15.5 }}>{hw.title}</strong>
                        <span className="badge info">{room?.subject || "Class"}</span>
                      </div>
                      <div
                        className="cell-sub"
                        style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}
                      >
                        <span>{room?.name || hw.classId}</span>
                        <span>·</span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <CalendarDays size={12} /> Due {hw.dueDate}
                        </span>
                      </div>
                      <p style={{ fontSize: 13, margin: "8px 0 0", color: "var(--text-secondary)" }}>
                        {hw.description}
                      </p>

                      {(s.role === "student" || s.role === "parent") && ownSub?.feedback && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: "8px 11px",
                            borderRadius: 9,
                            background: "rgba(92, 224, 176, 0.1)",
                            border: "1px solid rgba(92, 224, 176, 0.25)",
                            fontSize: 12,
                            color: "var(--text-secondary)",
                          }}
                        >
                          <strong>Tutor feedback:</strong> {ownSub.feedback}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {s.role === "student" ? (
                      <>
                        {ownSub && (
                          <span className={`badge ${ownSub.status === "Reviewed" ? "success" : "info"}`}>
                            {ownSub.status}
                          </span>
                        )}
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => {
                            setSubmitHomeworkId(hw.id);
                            setResponseText(ownSub?.response || "");
                          }}
                        >
                          <Send size={13} /> {ownSub ? "Update response" : "Submit response"}
                        </button>
                      </>
                    ) : canManage ? (
                      <>
                        <span
                          className={`badge ${
                            sub?.status === "Reviewed"
                              ? "success"
                              : sub?.status === "Submitted"
                                ? "warning"
                                : ""
                          }`}
                        >
                          {sub?.status || "No submissions"}
                        </span>
                        {sub && (
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => {
                              setReviewSubmissionId(sub.id);
                              setFeedbackText(sub.feedback || "");
                            }}
                          >
                            <MessageSquare size={13} /> {sub.status === "Reviewed" ? "Edit feedback" : "Review"}
                          </button>
                        )}
                      </>
                    ) : (
                      <span className={`badge ${ownSub?.status === "Reviewed" ? "success" : "info"}`}>
                        {ownSub?.status || "Pending"}
                      </span>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <GlassCard>
          <EmptyState
            icon={<BookOpen size={22} />}
            title="No homework published"
            description="Assignments for this role and class list will appear here."
          />
        </GlassCard>
      )}

      <GlassModal
        open={publishOpen}
        onClose={() => {
          setPublishOpen(false);
          setPublishError(null);
        }}
        title="Publish homework"
        description="Assign new work to a class."
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setPublishOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="publish-hw-form" className="btn-primary">
              Publish
            </button>
          </>
        }
      >
        <form id="publish-hw-form" className="form-grid" onSubmit={handlePublish} noValidate>
          <div>
            <label className="field-label" htmlFor="hw-title">
              Title *
            </label>
            <input
              id="hw-title"
              className="field"
              placeholder="Title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (publishError) setPublishError(null);
              }}
            />
            {publishError && <p className="field-error">{publishError}</p>}
          </div>
          <div className="form-grid-2">
            <div>
              <label className="field-label" htmlFor="hw-class">
                Class
              </label>
              <select
                id="hw-class"
                className="field"
                value={classId}
                onChange={(event) => setClassId(event.target.value)}
              >
                {s.classes.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="hw-due">
                Due date
              </label>
              <input
                id="hw-due"
                type="date"
                className="field"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="hw-desc">
              Instructions
            </label>
            <textarea
              id="hw-desc"
              className="field"
              placeholder="Instructions"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>
        </form>
      </GlassModal>

      <GlassModal
        open={Boolean(submitHomeworkId)}
        onClose={() => setSubmitHomeworkId(null)}
        title="Submit homework response"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setSubmitHomeworkId(null)}>
              Cancel
            </button>
            <button type="submit" form="submit-hw-form" className="btn-primary">
              Submit
            </button>
          </>
        }
      >
        <form id="submit-hw-form" className="form-grid" onSubmit={handleSubmitWork}>
          <div>
            <label className="field-label" htmlFor="hw-response">
              Your answer / notes
            </label>
            <textarea
              id="hw-response"
              className="field"
              placeholder="Write your completed solution or notes…"
              value={responseText}
              onChange={(event) => setResponseText(event.target.value)}
            />
          </div>
        </form>
      </GlassModal>

      <GlassModal
        open={Boolean(reviewSubmissionId)}
        onClose={() => setReviewSubmissionId(null)}
        title="Review student submission"
        footer={
          <>
            <button type="button" className="btn-secondary" onClick={() => setReviewSubmissionId(null)}>
              Cancel
            </button>
            <button type="submit" form="review-hw-form" className="btn-primary">
              Save feedback
            </button>
          </>
        }
      >
        <form id="review-hw-form" className="form-grid" onSubmit={handleReview}>
          <div>
            <label className="field-label" htmlFor="hw-feedback">
              Feedback
            </label>
            <textarea
              id="hw-feedback"
              className="field"
              placeholder="Share constructive feedback…"
              value={feedbackText}
              onChange={(event) => setFeedbackText(event.target.value)}
            />
          </div>
        </form>
      </GlassModal>
    </div>
  );
}
