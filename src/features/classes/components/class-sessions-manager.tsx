"use client";
import { useState, useTransition } from "react";
import { useTranslation, useLocale } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import {
  createSessionAction,
  listAttendanceBySessionAction,
  markAttendanceAction,
} from "@/features/class-delivery/server/actions";

type Session = {
  id: string;
  title: string;
  startsAt: string | Date;
  endsAt: string | Date;
  status: string;
  meetingUrl: string | null;
};
type Enrollment = {
  id: string;
  studentName: string;
  studentType: string;
  status: string;
};
type Attendance = {
  id: string;
  enrollmentId: string;
  status: string;
  studentName: string;
};

const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

export function ClassSessionsManager({
  classId,
  initialSessions,
  enrollments,
}: {
  classId: string;
  initialSessions: Session[];
  enrollments: Enrollment[];
}) {
  const t = useTranslation("classes");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const [pending, start] = useTransition();
  const [sessions, setSessions] = useState(initialSessions);
  const [selected, setSelected] = useState<string>("");
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    startsAt: "",
    endsAt: "",
    meetingUrl: "",
    status: "scheduled",
  });

  const fmt = (v: string | Date) => formatDateTime(v, locale);

  async function loadAttendance(sessionId: string) {
    setSelected(sessionId);
    const rows = await listAttendanceBySessionAction(sessionId);
    setAttendance(rows as any);
  }

  function createSession() {
    setMsg(null);
    start(async () => {
      try {
        const r = await createSessionAction({ classId, ...form });
        setSessions((prev) => [r as any, ...prev]);
        setForm({
          title: "",
          startsAt: "",
          endsAt: "",
          meetingUrl: "",
          status: "scheduled",
        });
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  function mark(
    enrollmentId: string,
    status: "present" | "late" | "absent" | "excused",
  ) {
    if (!selected) return;
    setMsg(null);
    start(async () => {
      try {
        await markAttendanceAction({
          sessionId: selected,
          enrollmentId,
          status,
        });
        await loadAttendance(selected);
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  const attByEnrollment = new Map(
    attendance.map((a) => [a.enrollmentId, a.status]),
  );

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div>
        <h2 className="text-lg font-black text-[var(--ink)]">
          {t("sessionsTitle")}
        </h2>
        <p className="text-sm text-[var(--muted)]">
          {t("sessionsDesc")}
        </p>
      </div>
      {msg && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {msg}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <div className="space-y-3 rounded-xl border border-[var(--line)] p-3">
          <h3 className="font-bold text-[var(--ink)]">{t("createSession")}</h3>
          <input
            className={inputCls}
            placeholder={t("title")}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className={inputCls}
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
          />
          <input
            className={inputCls}
            type="datetime-local"
            value={form.endsAt}
            onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
          />
          <input
            className={inputCls}
            placeholder={t("meetingUrl")}
            value={form.meetingUrl}
            onChange={(e) => setForm({ ...form, meetingUrl: e.target.value })}
          />
          <select
            className={inputCls}
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            {["scheduled", "live", "completed", "cancelled"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={pending}
            onClick={createSession}
            className="h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            {pending ? t("saving") : t("createSession")}
          </button>
          <div className="space-y-2 pt-2">
            {sessions.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => loadAttendance(s.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${selected === s.id ? "border-[var(--primary)] bg-[var(--primary-soft)]" : "border-[var(--line)]"}`}
              >
                <div className="font-semibold text-[var(--ink)]">{s.title}</div>
                <div className="text-xs text-[var(--muted)]">
                  {fmt(s.startsAt)} · {s.status}
                </div>
              </button>
            ))}
            {sessions.length === 0 && (
              <p className="text-sm text-[var(--muted)]">{t("noSessions")}</p>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--line)] p-3">
          <h3 className="font-bold text-[var(--ink)]">{t("attendance")}</h3>
          {!selected ? (
            <p className="mt-2 text-sm text-[var(--muted)]">
              {t("selectSession")}
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--bg)] text-[var(--muted)]">
                  <tr>
                    <th className="px-3 py-2">{t("student")}</th>
                    <th className="px-3 py-2">{t("status")}</th>
                    <th className="px-3 py-2">{t("mark")}</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((e) => (
                    <tr key={e.id} className="border-t border-[var(--line)]">
                      <td className="px-3 py-2 text-[var(--ink)]">
                        {e.studentName}
                        <div className="text-xs text-[var(--muted)]">
                          {e.studentType}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-[var(--muted)]">
                        {attByEnrollment.get(e.id) ?? t("unmarked")}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap gap-1">
                          {(
                            ["present", "late", "absent", "excused"] as const
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={pending}
                              onClick={() => mark(e.id, st)}
                              className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {enrollments.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-3 py-6 text-center text-[var(--muted)]"
                      >
                        {t("noEnrollments")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
