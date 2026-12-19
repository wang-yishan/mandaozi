"use client";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";

import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  GraduationCap,
  Send,
} from "lucide-react";
import { type ReactNode, useState, useTransition } from "react";
import { submitAssignmentAction } from "../server/actions";
import { submitAssessmentAttemptAction } from "../server/student-actions";

type Session = {
  id: string;
  title: string;
  startsAt: string | Date;
  endsAt: string | Date;
  status: string;
  meetingUrl: string | null;
};
type Material = {
  id: string;
  title: string;
  materialType: string;
  fileUrl: string;
};
type Assignment = {
  id: string;
  title: string;
  instructions: string;
  dueAt: string | Date | null;
  status: string;
};
type Assessment = {
  id: string;
  title: string;
  type: string;
  maxScore: number;
  status: string;
};
type AssessmentResult = {
  assessmentId: string;
  score: number;
  passed: boolean;
  notes?: string | null;
};
type Progress = {
  attendanceRate: number;
  assignmentCompletionRate: number;
  assessmentScore: number;
  overallProgress: number;
  graduationEligible: boolean;
} | null;
type Cert = {
  certificateNumber: string;
  issuedAt: string | Date;
  status: string;
} | null;

const fmtDate = (v: any, locale: AppLocale) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? "—"
    : formatDateTime(d, locale, { dateStyle: "medium", timeStyle: "short" });
};
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none transition focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/20";

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
        {label}
      </div>
      <div className="mt-1 text-2xl font-black text-[var(--ink)]">{value}</div>
    </div>
  );
}

function Section({
  icon,
  title,
  subtitle,
  count,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  count?: number;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--primary)]">
            {icon}
          </div>
          <div>
            <h2 className="text-lg font-black text-[var(--ink)]">{title}</h2>
            <p className="text-sm text-[var(--muted)]">{subtitle}</p>
          </div>
        </div>
        {typeof count === "number" ? (
          <span className="rounded-full bg-[var(--bg)] px-2.5 py-1 text-xs font-bold text-[var(--muted)]">
            {count}
          </span>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function MyClassDelivery({
  classId: _classId,
  sessions,
  materials,
  assignments,
  assessments = [],
  assessmentResults = [],
  progress,
  certificate,
}: {
  classId: string;
  sessions: Session[];
  materials: Material[];
  assignments: Assignment[];
  assessments?: Assessment[];
  assessmentResults?: AssessmentResult[];
  progress?: Progress;
  certificate?: Cert;
}) {
  const locale = useLocale() as AppLocale;
  const fmt = (v: any) => fmtDate(v, locale);
  const t = useTranslation("dashboard");
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );
  const [drafts, setDrafts] = useState<
    Record<string, { content: string; fileUrl: string }>
  >({});
  const [asmDrafts, setAsmDrafts] = useState<Record<string, string>>({});

  function submit(assignmentId: string) {
    setMsg(null);
    const d = drafts[assignmentId] || { content: "", fileUrl: "" };
    start(async () => {
      try {
        await submitAssignmentAction({
          assignmentId,
          content: d.content || null,
          fileUrl: d.fileUrl || null,
        });
        setMsg({ type: "ok", text: t("assignmentSubmissionSaved") });
      } catch (e) {
        setMsg({
          type: "err",
          text: e instanceof Error ? e.message : t("failedToSubmit"),
        });
      }
    });
  }

  function submitAssessment(assessmentId: string) {
    setMsg(null);
    const answer = asmDrafts[assessmentId] || "";
    if (!answer.trim()) {
      setMsg({ type: "err", text: t("answerRequired") });
      return;
    }
    start(async () => {
      try {
        await submitAssessmentAttemptAction({
          classId: _classId,
          assessmentId,
          answer,
        });
        setMsg({
          type: "ok",
          text: t("assessmentSubmittedForReview"),
        });
      } catch (e) {
        setMsg({
          type: "err",
          text: e instanceof Error ? e.message : t("failedToSubmitAssessment"),
        });
      }
    });
  }

  return (
    <div className="space-y-6 pb-8">
      {msg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm ${msg.type === "ok" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"}`}
        >
          {msg.text}
        </div>
      )}

      {progress && (
        <Section
          icon={<GraduationCap className="size-5" />}
          title={t("progressCertificate")}
          subtitle={t("progressCertificateDesc")}
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label={t("attendance")}
              value={`${progress.attendanceRate}%`}
            />
            <StatCard
              label={t("assignmentsLabel")}
              value={`${progress.assignmentCompletionRate}%`}
            />
            <StatCard
              label={t("assessmentLabel")}
              value={`${progress.assessmentScore}%`}
            />
            <StatCard label={t("overall")} value={`${progress.overallProgress}%`} />
            <StatCard
              label={t("graduation")}
              value={progress.graduationEligible ? t("eligible") : t("inProgress")}
            />
          </div>
          <div className="mt-4">
            {certificate ? (
              <div className="flex flex-col gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                    <Award className="size-5" />
                  </div>
                  <div>
                    <div className="font-bold text-emerald-800 dark:text-emerald-200">
                      {t("certificateIssued")}
                    </div>
                    <div className="text-sm text-emerald-700/90 dark:text-emerald-300/90">
                      {certificate.certificateNumber} · {certificate.status}
                    </div>
                  </div>
                </div>
                <Link
                  href={`/dashboard/my-classes/${_classId}/certificate`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Award className="size-4" /> {t("viewDownload")}
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--muted)]">
                {t("certificateNotIssuedYet")}
              </div>
            )}
          </div>
        </Section>
      )}

      <Section
        icon={<Calendar className="size-5" />}
        title="Sessions"
        subtitle="Upcoming and past class sessions."
        count={sessions.length}
      >
        <div className="grid gap-3">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-[var(--ink)]">{s.title}</h3>
                  <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    {s.status}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm text-[var(--muted)]">
                  <Clock className="size-4" /> {fmt(s.startsAt)} -{" "}
                  {fmt(s.endsAt)}
                </div>
              </div>
              {s.meetingUrl ? (
                <a
                  href={s.meetingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                >
                  Join <ExternalLink className="size-4" />
                </a>
              ) : null}
            </div>
          ))}
          {sessions.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
              {t("noSessionsYet")}
            </div>
          )}
        </div>
      </Section>

      <Section
        icon={<BookOpen className="size-5" />}
        title="Materials"
        subtitle="Published learning resources for this class."
        count={materials.length}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {materials.map((m) => (
            <a
              key={m.id}
              href={m.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 hover:border-[var(--primary)]/40"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  <FileText className="size-3.5" /> {m.materialType}
                </div>
                <div className="mt-1 truncate font-semibold text-[var(--ink)]">
                  {m.title}
                </div>
              </div>
              <ExternalLink className="size-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--primary)]" />
            </a>
          ))}
          {materials.length === 0 && (
            <div className="sm:col-span-2 rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
              No published materials yet.
            </div>
          )}
        </div>
      </Section>

      <Section
        icon={<CheckCircle2 className="size-5" />}
        title="Assessments"
        subtitle="Submit your assessment attempts for review."
        count={assessments.length}
      >
        <div className="grid gap-4">
          {assessments.map((a) => {
            const r = assessmentResults.find((x) => x.assessmentId === a.id);
            return (
              <div
                key={a.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[var(--ink)]">{a.title}</h3>
                    <p className="text-xs text-[var(--muted)]">
                      {a.type} · max score {a.maxScore}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${r ? (r.passed ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700 dark:text-amber-300") : "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300"}`}
                  >
                    {r
                      ? r.passed
                        ? `Passed · ${r.score}`
                        : `Reviewed · ${r.score}`
                      : "Not submitted"}
                  </span>
                </div>
                {r?.notes ? (
                  <div className="mt-3 rounded-xl bg-[var(--surface)] px-3 py-2 text-xs text-[var(--muted)]">
                    Latest note: {r.notes}
                  </div>
                ) : null}
                <div className="mt-3 space-y-2">
                  <textarea
                    className={`${inputCls} min-h-[96px]`}
                    placeholder="Write your answer / attempt..."
                    value={asmDrafts[a.id] ?? ""}
                    onChange={(e) =>
                      setAsmDrafts((p) => ({ ...p, [a.id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => submitAssessment(a.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                  >
                    <Send className="size-4" />{" "}
                    {pending ? "Submitting..." : "Submit Attempt"}
                  </button>
                </div>
              </div>
            );
          })}
          {assessments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
              No published assessments yet.
            </div>
          )}
        </div>
      </Section>

      <Section
        icon={<FileText className="size-5" />}
        title="Assignments"
        subtitle="Submit your work before the due date."
        count={assignments.length}
      >
        <div className="grid gap-4">
          {assignments.map((a) => {
            const d = drafts[a.id] || { content: "", fileUrl: "" };
            return (
              <div
                key={a.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[var(--ink)]">{a.title}</h3>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[var(--muted)]">
                      <Clock className="size-3.5" /> Due: {fmt(a.dueAt)}
                    </div>
                  </div>
                </div>
                {a.instructions ? (
                  <div className="rounded-xl bg-[var(--surface)] px-3 py-3 text-sm text-[var(--ink)] whitespace-pre-wrap">
                    {a.instructions}
                  </div>
                ) : null}
                <textarea
                  className={`${inputCls} min-h-[110px]`}
                  placeholder={t("answerPlaceholder")}
                  value={d.content}
                  onChange={(e) =>
                    setDrafts((p) => ({
                      ...p,
                      [a.id]: { ...d, content: e.target.value },
                    }))
                  }
                />
                <input
                  className={inputCls}
                  placeholder={t("fileUrlOptional")}
                  value={d.fileUrl}
                  onChange={(e) =>
                    setDrafts((p) => ({
                      ...p,
                      [a.id]: { ...d, fileUrl: e.target.value },
                    }))
                  }
                />
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => submit(a.id)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Send className="size-4" />{" "}
                  {pending ? t("saving") : t("submitAssignment")}
                </button>
              </div>
            );
          })}
          {assignments.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
              {t("noAssignmentsYet")}
            </div>
          )}
        </div>
      </Section>
    </div>
  );
}
