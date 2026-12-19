"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/hooks";
import { useState, useTransition } from "react";
import {
  createClassAssessmentAction,
  recordAssessmentResultAction,
} from "@/features/class-delivery/server/actions";

type Assessment = {
  id: string;
  title: string;
  type: string;
  maxScore: number;
  status: string;
};
type Enrollment = { id: string; studentName: string };

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

export function ClassAssessmentsManager({
  classId,
  initial,
  enrollments,
}: {
  classId: string;
  initial: Assessment[];
  enrollments: Enrollment[];
}) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    type: "quiz",
    maxScore: "100",
    status: "published",
  });
  const [record, setRecord] = useState({
    assessmentId: "",
    enrollmentId: "",
    score: "",
    passed: "true",
    notes: "",
  });

  function create() {
    setMsg(null);
    start(async () => {
      try {
        const r = await createClassAssessmentAction({
          classId,
          ...form,
          maxScore: Number(form.maxScore) || 100,
        });
        setItems((p) => [r as any, ...p]);
        setForm({
          title: "",
          type: "quiz",
          maxScore: "100",
          status: "published",
        });
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  function saveResult() {
    setMsg(null);
    if (!record.assessmentId || !record.enrollmentId) {
      setMsg(t("selectAssessmentAndStudent"));
      return;
    }
    start(async () => {
      try {
        await recordAssessmentResultAction({
          classId,
          assessmentId: record.assessmentId,
          enrollmentId: record.enrollmentId,
          score: Number(record.score) || 0,
          passed: record.passed === "true",
          notes: record.notes || null,
        });
        setMsg(t("resultRecorded"));
        setRecord((r) => ({ ...r, score: "", notes: "" }));
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div>
        <h2 className="text-lg font-black text-[var(--ink)]">{t("assessmentsTitle")}</h2>
        <p className="text-sm text-[var(--muted)]">{t("assessmentsDesc")}</p>
      </div>
      {msg && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]">
          {msg}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-[var(--line)] p-3">
          <h3 className="font-bold text-[var(--ink)]">{t("createAssessment")}</h3>
          <input
            className={inputCls}
            placeholder={t("title")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              className={inputCls}
              placeholder={t("assessmentType")}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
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
              <option value="draft">{t("draft")}</option>
              <option value="published">{t("publish").toLowerCase()}</option>
              <option value="closed">closed</option>
            </select>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={create}
            className="h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            {t("addAssessment")}
          </button>
          <div className="space-y-2">
            {items.map((a) => (
              <div
                key={a.id}
                className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
              >
                <div className="font-semibold text-[var(--ink)]">{a.title}</div>
                <div className="text-[var(--muted)]">
                  {a.type} · max {a.maxScore} · {a.status}
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <p className="text-sm text-[var(--muted)]">{t("noAssessments")}</p>
            )}
          </div>
        </div>
        <div className="space-y-3 rounded-xl border border-[var(--line)] p-3">
          <h3 className="font-bold text-[var(--ink)]">{t("recordResult")}</h3>
          <select
            className={inputCls}
            value={record.assessmentId}
            onChange={(e) =>
              setRecord({ ...record, assessmentId: e.target.value })
            }
          >
            <option value="">{t("selectAssessment")}</option>
            {items.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
          <select
            className={inputCls}
            value={record.enrollmentId}
            onChange={(e) =>
              setRecord({ ...record, enrollmentId: e.target.value })
            }
          >
            <option value="">{t("selectStudent")}</option>
            {enrollments.map((e) => (
              <option key={e.id} value={e.id}>
                {e.studentName}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              className={inputCls}
              type="number"
              placeholder={t("score")}
              value={record.score}
              onChange={(e) => setRecord({ ...record, score: e.target.value })}
            />
            <select
              className={inputCls}
              value={record.passed}
              onChange={(e) => setRecord({ ...record, passed: e.target.value })}
            >
              <option value="true">{t("passed")}</option>
              <option value="false">{t("notPassed")}</option>
            </select>
          </div>
          <input
            className={inputCls}
            placeholder={t("notesOptional")}
            value={record.notes}
            onChange={(e) => setRecord({ ...record, notes: e.target.value })}
          />
          <button
            type="button"
            disabled={pending}
            onClick={saveResult}
            className="h-11 rounded-xl border border-[var(--line)] px-4 text-sm font-bold disabled:opacity-50"
          >
            {t("saveResult")}
          </button>
        </div>
      </div>
    </div>
  );
}
