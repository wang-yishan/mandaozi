"use client";

import {
  buildMonthCalendarCells,
  getLearningDayFillPercent,
  type LearningDay,
  parseDateKey,
  shiftMonth,
  summarizeLearningMonth,
  toMonthKey,
} from "@mandaozi/business/home-dashboard";
import { CalendarDays, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslation } from "@/i18n/hooks";
import type { LearningHistoryError } from "../../hooks/use-learning-history";

interface LearningCalendarProps {
  year: number;
  month: number;
  history: Record<string, LearningDay>;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
  todayKey: string;
  targetXp: number;
  loading: boolean;
  error: LearningHistoryError;
  onRetry: () => void;
}

function monthLabel(locale: string, year: number, month: number): string {
  const name = new Intl.DateTimeFormat(locale, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, 1)));
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function LearningCalendar({
  year,
  month,
  history,
  selectedDate,
  onSelectDate,
  onMonthChange,
  todayKey,
  targetXp,
  loading,
  error,
  onRetry,
}: LearningCalendarProps) {
  const t = useTranslation("dashboard");
  const locale = useLocale();
  const cells = buildMonthCalendarCells({
    year,
    month,
    history,
    todayKey,
    targetXp,
  });
  const monthRecords = Object.values(history).filter((record) =>
    record.date.startsWith(toMonthKey(year, month)),
  );
  const summary = summarizeLearningMonth(monthRecords);
  const currentMonthName = monthLabel(locale, year, month);

  const selected = history[selectedDate];
  const parsedSelected = parseDateKey(selectedDate);
  const [selY, selM, selD] = parsedSelected.year
    ? ([
        parsedSelected.year,
        parsedSelected.month + 1,
        parsedSelected.day,
      ] as const)
    : ([year, month + 1, 1] as const);
  const selXp = selected?.xp ?? 0;
  const selTarget = selected?.targetXp ?? targetXp;
  const selPct = getLearningDayFillPercent(selXp, selTarget);
  const selIsFuture = selectedDate > todayKey;
  const weekdays = [
    t("dayMon"),
    t("dayTue"),
    t("dayWed"),
    t("dayThu"),
    t("dayFri"),
    t("daySat"),
    t("daySun"),
  ];

  const move = (delta: number) => {
    const next = shiftMonth(year, month, delta);
    onMonthChange(next.year, next.month);
  };

  const loadError = error === "load";

  return (
    <div className="mx-auto w-full max-w-[480px]">
      <section
        aria-label={t("learningHistory")}
        className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5"
      >
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--teal)] text-white">
            <CalendarDays size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-base font-extrabold leading-tight text-[var(--ink)] sm:text-lg">
              {t("learningHistory")}
            </h2>
            <p className="mt-0.5 text-xs leading-4 text-[var(--muted)]">
              {t("learningHistoryDesc", { targetXp })}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label={t("previousMonth")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface2)] text-[var(--ink)] transition hover:border-[var(--gold)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] sm:h-9 sm:w-9"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <p className="font-display text-center text-sm font-extrabold text-[var(--ink)] sm:text-base">
            {currentMonthName} {year}
            {loading && (
              <span className="block text-[11px] font-bold text-[var(--muted)]">
                {t("loadingHistory")}
              </span>
            )}
          </p>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label={t("nextMonth")}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface2)] text-[var(--ink)] transition hover:border-[var(--gold)] focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] sm:h-9 sm:w-9"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>

        {loadError ? (
          <div className="mt-3 rounded-xl border border-dashed border-[var(--danger)] p-3 text-center">
            <p className="text-xs font-bold text-[var(--danger)]">
              {t("historyLoadError")}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 min-h-[44px] rounded-full bg-[var(--danger)] px-5 text-xs font-extrabold text-white"
            >
              {t("retry")}
            </button>
          </div>
        ) : (
          <>
            <div className="mx-auto mt-3 w-full max-w-[360px]">
              <div className="grid grid-cols-7 gap-1" aria-hidden="true">
                {weekdays.map((label) => (
                  <span
                    key={label}
                    className="pb-0.5 text-center text-[10px] font-extrabold uppercase tracking-wide text-[var(--muted)]"
                  >
                    {label}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {(() => {
                  let emptySlot = 0;
                  return cells.map((cell) => {
                    if (cell === null) {
                      emptySlot += 1;
                      return (
                        <span
                          key={`empty-${toMonthKey(year, month)}-${emptySlot}`}
                          aria-hidden="true"
                        />
                      );
                    }
                    const isSelected = cell.date === selectedDate;
                    return (
                      <button
                        key={cell.date}
                        type="button"
                        onClick={() => onSelectDate(cell.date)}
                        aria-pressed={isSelected}
                        aria-label={`${t("dayAriaLabel", {
                          day: cell.day,
                          month: currentMonthName,
                          year,
                          xp: cell.xp,
                          targetXp: cell.targetXp,
                        })}${cell.isToday ? t("todayAriaSuffix") : ""}`}
                        className={`relative aspect-square overflow-hidden rounded-xl border bg-[var(--surface2)] text-[var(--ink)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:[box-shadow:var(--focus-ring)] ${
                          isSelected
                            ? "border-[var(--gold)] ring-2 ring-[var(--gold)]"
                            : cell.isToday
                              ? "border-[var(--red)]"
                              : "border-[var(--line)]"
                        }`}
                      >
                        {cell.fillPercent > 0 && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 transition-[height] duration-700 ease-out"
                            style={{
                              height: `${cell.fillPercent}%`,
                              background:
                                "linear-gradient(to top, var(--teal), color-mix(in srgb, var(--teal) 55%, white))",
                            }}
                          >
                            <svg
                              viewBox="0 0 120 12"
                              preserveAspectRatio="none"
                              aria-hidden="true"
                              className="animate-ref-wave absolute left-0 top-0 h-[7px] w-[200%]"
                            >
                              <path
                                d="M0 8 Q15 2 30 8 T60 8 T90 8 T120 8 V12 H0 Z"
                                fill="var(--teal)"
                                opacity=".5"
                              />
                            </svg>
                            <span className="absolute bottom-[18%] left-[22%] h-1 w-1 rounded-full bg-white/50" />
                            <span className="absolute bottom-[42%] right-[24%] h-0.5 w-0.5 rounded-full bg-white/40" />
                          </span>
                        )}
                        {cell.isToday && (
                          <span
                            aria-hidden="true"
                            className="absolute left-1/2 top-0.5 z-10 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--red)]"
                          />
                        )}
                        {cell.goalReached && (
                          <span
                            aria-hidden="true"
                            className="absolute right-0.5 top-0.5 z-10 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--gold-on,#3a2700)]"
                          >
                            <Check size={9} strokeWidth={3.5} />
                          </span>
                        )}
                        <span
                          className={`absolute inset-0 z-10 flex items-center justify-center font-display text-xs font-extrabold sm:text-sm ${
                            cell.fillPercent >= 55 ? "text-white" : ""
                          } ${cell.isFuture ? "opacity-40" : ""}`}
                        >
                          {cell.day}
                        </span>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--muted)]">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[var(--line)] bg-[var(--surface2)]" />
                {t("legendNoXp")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="relative h-3 w-3 overflow-hidden rounded border border-[var(--line)] bg-[var(--surface2)]">
                  <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--teal)]" />
                </span>
                {t("legendPartial")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[var(--line)] bg-[var(--teal)]" />
                {t("legendGoalReached")}
              </span>
            </div>

            <div
              key={selectedDate}
              className="animate-ref-pop mt-3 rounded-xl bg-[var(--surface2)] p-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[var(--ink)]">
                    {selD} {monthLabel(locale, selY, selM - 1)} {selY}
                    {selectedDate === todayKey && (
                      <span className="text-[var(--red)]">{t("todayTag")}</span>
                    )}
                  </p>
                  <p className="text-xs font-semibold text-[var(--muted)]">
                    {selIsFuture
                      ? t("historyNotYet", { targetXp: selTarget })
                      : selXp === 0
                        ? t("historyNoXp", { targetXp: selTarget })
                        : `${t("historyXpProgress", {
                            xp: selXp,
                            targetXp: selTarget,
                          })}${selPct >= 100 ? t("historyGoalCelebration") : ""}`}
                  </p>
                </div>
                <span className="font-display shrink-0 text-2xl font-extrabold text-[var(--teal)]">
                  {selPct}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg2)]">
                <div
                  className="h-full rounded-full bg-[var(--teal)] transition-all duration-700"
                  style={{ width: `${selPct}%` }}
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
              {[
                { value: `${summary.totalXp} XP`, label: t("totalThisMonth") },
                {
                  value: `${summary.activeDays} ${t("daysUnit")}`,
                  label: t("activeDays"),
                },
                {
                  value: `${summary.goalReachedDays} ${t("daysUnit")}`,
                  label: t("goalReachedDays"),
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-[var(--line)] px-1.5 py-2"
                >
                  <p className="font-display text-sm font-extrabold leading-none text-[var(--ink)] sm:text-base">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10px] font-bold text-[var(--muted)]">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
      {error === "save" && (
        <p className="mt-2 text-center text-xs font-bold text-[var(--danger)]">
          {t("historySaveError")}{" "}
          <button type="button" onClick={onRetry} className="underline">
            {t("retry")}
          </button>
        </p>
      )}
    </div>
  );
}
