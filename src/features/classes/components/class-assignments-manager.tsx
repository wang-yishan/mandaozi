"use client";
import { useState, useTransition } from "react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import {
  createAssignmentAction,
  listSubmissionsByAssignmentAction,
  reviewSubmissionAction,
  setAssignmentStatusAction,
} from "@/features/class-delivery/server/actions";

type Assignment = {
  id: string;
  title: string;
  status: string;
  dueAt: string | Date | null;
  maxScore: number | null;
};
type Submission = {
  id: string;
  studentName: string;
  status: string;
  score: number | null;
  feedback: string | null;
  content: string | null;
  fileUrl: string | null;
};
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";


export function ClassAssignmentsManager({
  classId,
  initial,
}: {
  classId: string;
  initial: Assignment[];
}) {
  const t = useTranslation("classes");
  const locale = useLocale() as AppLocale;
  const fmt = (v: any) => (v ? formatDateTime(v, locale) : "—");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [selected, setSelected] = useState<string>("");
  const [subs, setSubs] = useState<Submission[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    instructions: "",
    dueAt: "",
    maxScore: "",
    status: "draft",
  });

  async function loadSubs(id: string) {
    setSelected(id);
    setSubs((await listSubmissionsByAssignmentAction(id)) as any);
  }
  function create() {
    setMsg(null);
    start(async () => {
      try {
        const r = await createAssignmentAction({
          classId,
          title: form.title,
          instructions: form.instructions,
          dueAt: form.dueAt || null,
          maxScore: form.maxScore === "" ? null : Number(form.maxScore),
          status: form.status,
        });
        setItems((p) => [r as any, ...p]);
        setForm({
          title: "",
          instructions: "",
          dueAt: "",
          maxScore: "",
          status: "draft",
        });
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }
  function setStatus(id: string, status: "draft" | "published" | "closed") {
    start(async () => {
      try {
        const r = await setAssignmentStatusAction(id, classId, status);
        setItems((p) =>
          p.map((x) => (x.id === (r as any).id ? (r as any) : x)),
        );
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }
  function review(submissionId: string, score: string, feedback: string) {
    start(async () => {
      try {
        await reviewSubmissionAction({
          submissionId,
          classId,
          score: score === "" ? null : Number(score),
          feedback,
          status: "reviewed",
        });
        if (selected) await loadSubs(selected);
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div>
        <h2 className="text-lg font-black text-[var(--ink)]">
          {t("assignmentsTitle")}
        </h2>
        <p className="text-sm text-[var(--muted)]">
          {t("assignmentsDesc")}
        </p>
      </div>
      {msg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {msg}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="space-y-3 rounded-xl border border-[var(--line)] p-3">
          <h3 className="font-bold text-[var(--ink)]">{t("createAssignment")}</h3>
          <input
            className={inputCls}
            placeholder={t("title")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            className={`${inputCls} min-h-[80px]`}
            placeholder={t("instructions")}
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
          />
          <input
            className={inputCls}
            type="datetime-local"
            value={form.dueAt}
            onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
          />
          <input
            className={inputCls}
            type="number"
            placeholder={t("maxScore")}
            value={form.maxScore}
            onChange={(e) => setForm({ ...form, maxScore: e.target.value })}
          />
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="draft">draft</option>
            <option value="published">published</option>
            <option value="closed">closed</option>
          </select>
          <button
            type="button"
            disabled={pending}
            onClick={create}
            className="h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            {pending ? "Saving..." : "Create Assignment"}
          </button>
          <div className="space-y-2 pt-2">
            {items.map((a) => (
              <div
                key={a.id}
                className={`rounded-lg border p-3 ${selected === a.id ? "border-[var(--primary)] bg-[var(--primary-soft)]" : "border-[var(--line)]"}`}
              >
                <button
                  type="button"
                  onClick={() => loadSubs(a.id)}
                  className="text-left w-full"
                >
                  <div className="font-semibold text-[var(--ink)]">
                    {a.title}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {a.status} · due {fmt(a.dueAt)}
                  </div>
                </button>
                <div className="mt-2 flex gap-1">
                  {(["draft", "published", "closed"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={pending}
                      onClick={() => setStatus(a.id, st)}
                      className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-sm text-[var(--muted)]">{t("noAssignments")}</p>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--line)] p-3">
          <h3 className="font-bold text-[var(--ink)]">{t("submissions")}</h3>
          {!selected ? (
            <p className="mt-2 text-sm text-[var(--muted)]">
              Select an assignment to review submissions.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {subs.map((s) => (
                <SubmissionRow
                  key={s.id}
                  s={s}
                  pending={pending}
                  onReview={review}
                />
              ))}
              {subs.length === 0 && (
                <p className="text-sm text-[var(--muted)]">
                  No submissions yet.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SubmissionRow({
  s,
  pending,
  onReview,
}: {
  s: Submission;
  pending: boolean;
  onReview: (id: string, score: string, feedback: string) => void;
}) {
  const [score, setScore] = useState(s.score?.toString() ?? "");
  const [feedback, setFeedback] = useState(s.feedback ?? "");
  return (
    <div className="rounded-lg border border-[var(--line)] p-3 space-y-2">
      <div className="flex justify-between gap-2">
        <div>
          <div className="font-semibold text-[var(--ink)]">{s.studentName}</div>
          <div className="text-xs text-[var(--muted)]">
            {s.status}
            {s.fileUrl ? (
              <>
                {" "}
                ·{" "}
                <a
                  href={s.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-[var(--primary)]"
                >
                  file
                </a>
              </>
            ) : null}
          </div>
        </div>
        <div className="text-xs text-[var(--muted)]">
          Score: {s.score ?? "—"}
        </div>
      </div>
      {s.content && (
        <div className="text-sm text-[var(--ink)] bg-[var(--bg)] rounded-lg p-2 whitespace-pre-wrap">
          {s.content}
        </div>
      )}
      <div className="grid gap-2 sm:grid-cols-[120px_1fr_auto]">
        <input
          className={inputCls}
          placeholder="Score"
          value={score}
          onChange={(e) => setScore(e.target.value)}
        />
        <input
          className={inputCls}
          placeholder="Feedback"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />
        <button
          type="button"
          disabled={pending}
          onClick={() => onReview(s.id, score, feedback)}
          className="h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold disabled:opacity-50"
        >
          Review
        </button>
      </div>
    </div>
  );
}
