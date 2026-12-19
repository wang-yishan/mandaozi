"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/i18n/hooks";
import { useState, useTransition } from "react";
import { createScheduleAction } from "@/features/class-delivery/server/actions";

type Schedule = {
  id: string;
  title: string;
  dayOfWeek: number | null;
  startTime: string | null;
  endTime: string | null;
  timezone: string;
  meetingUrl: string | null;
  isActive: boolean;
};
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

export function ClassSchedulesManager({
  classId,
  initial,
}: {
  classId: string;
  initial: Schedule[];
}) {
  const t = useTranslation("classes");
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [msg, setMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    dayOfWeek: "",
    startTime: "",
    endTime: "",
    timezone: "Asia/Jakarta",
    meetingUrl: "",
  });

  const days = [
    t("daySun"),
    t("dayMon"),
    t("dayTue"),
    t("dayWed"),
    t("dayThu"),
    t("dayFri"),
    t("daySat"),
  ];

  function create() {
    setMsg(null);
    start(async () => {
      try {
        const r = await createScheduleAction({
          classId,
          title: form.title,
          dayOfWeek: form.dayOfWeek === "" ? null : Number(form.dayOfWeek),
          startTime: form.startTime || null,
          endTime: form.endTime || null,
          timezone: form.timezone || "Asia/Jakarta",
          meetingUrl: form.meetingUrl || null,
        });
        setItems((p) => [r as any, ...p]);
        setForm({
          title: "",
          dayOfWeek: "",
          startTime: "",
          endTime: "",
          timezone: "Asia/Jakarta",
          meetingUrl: "",
        });
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : t("failed"));
      }
    });
  }

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div>
        <h2 className="text-lg font-black text-[var(--ink)]">{t("schedulesTitle")}</h2>
        <p className="text-sm text-[var(--muted)]">{t("schedulesDesc")}</p>
      </div>
      {msg && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]">
          {msg}
        </div>
      )}
      <div className="grid gap-3 rounded-xl border border-[var(--line)] p-3 sm:grid-cols-3">
        <input
          className={inputCls}
          placeholder={t("scheduleTitlePlaceholder")}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <select
          className={inputCls}
          value={form.dayOfWeek}
          onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}
        >
          <option value="">{t("dayOptional")}</option>
          {days.map((d, i) => (
            <option key={d} value={i}>
              {d}
            </option>
          ))}
        </select>
        <input
          className={inputCls}
          placeholder={t("timezone")}
          value={form.timezone}
          onChange={(e) => setForm({ ...form, timezone: e.target.value })}
        />
        <input
          className={inputCls}
          type="time"
          value={form.startTime}
          onChange={(e) => setForm({ ...form, startTime: e.target.value })}
        />
        <input
          className={inputCls}
          type="time"
          value={form.endTime}
          onChange={(e) => setForm({ ...form, endTime: e.target.value })}
        />
        <input
          className={inputCls}
          placeholder={t("meetingUrl")}
          value={form.meetingUrl}
          onChange={(e) => setForm({ ...form, meetingUrl: e.target.value })}
        />
        <div className="sm:col-span-3">
          <button
            type="button"
            disabled={pending}
            onClick={create}
            className="h-11 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            {t("addSchedule")}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {items.map((s) => (
          <div
            key={s.id}
            className="rounded-lg border border-[var(--line)] px-3 py-2 text-sm"
          >
            <div className="font-semibold text-[var(--ink)]">{s.title}</div>
            <div className="text-[var(--muted)]">
              {s.dayOfWeek == null ? "—" : days[s.dayOfWeek]} · {s.startTime ?? "—"}-{s.endTime ?? "—"} {s.timezone}
              {s.isActive ? "" : ` · ${t("inactive")}`}
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-[var(--muted)]">{t("noSchedules")}</p>
        )}
      </div>
    </div>
  );
}
