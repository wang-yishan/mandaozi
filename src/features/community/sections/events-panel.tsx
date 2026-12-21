"use client";

import { CalendarDays, CheckCircle2, Circle } from "lucide-react";
import { useLocale } from "next-intl";
import { useTranslation } from "@/i18n/hooks";
import { CommunityAccessModal } from "../components/community-access-modal";
import {
  useCommunityEvents,
  useToggleEventGoing,
} from "../hooks/use-community";
import { useCommunityAuthGate } from "../hooks/use-community-auth-gate";

function formatEventDate(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function EventsPanel({ communityId }: { communityId: string }) {
  const t = useTranslation("community");
  const locale = useLocale();
  const { data, isLoading, isError } = useCommunityEvents(communityId);
  const toggle = useToggleEventGoing(communityId);
  const gate = useCommunityAuthGate();

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-black text-[var(--ink)]">
        {t("eventsTitle")}
      </h2>

      {isLoading ? (
        <div className="space-y-3">
          {["sk-0", "sk-1", "sk-2"].map((k) => (
            <div
              key={k}
              className="h-28 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {t("loadError")}
        </div>
      ) : !data || data.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--bg)] text-[var(--muted)]">
            <CalendarDays className="size-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[var(--ink)]">
            {t("noEvents")}
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("noEventsDesc")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((event) => (
            <article
              key={event.id}
              className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
                  {formatEventDate(event.date, locale)}
                </p>
                <h3 className="mt-1 text-base font-black text-[var(--ink)]">
                  {event.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {event.description}
                </p>
                <p className="mt-2 text-xs font-semibold text-[var(--muted)]">
                  {t("goingCount", { count: event.goingCount })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => gate.requireAuth(() => toggle.mutate(event.id))}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start rounded-full px-4 text-sm font-bold border transition ${
                  event.going
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-300"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                }`}
                aria-pressed={event.going}
              >
                {event.going ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Circle size={16} />
                )}
                {event.going ? t("going") : t("notGoing")}
              </button>
            </article>
          ))}
        </div>
      )}
      <CommunityAccessModal
        open={gate.modalOpen}
        variant="auth"
        onClose={gate.closeModal}
      />
    </div>
  );
}
