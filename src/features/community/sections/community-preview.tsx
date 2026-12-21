"use client";

import type {
  PreviewFeedItem,
  PreviewTopicFilter,
} from "@mandaozi/business/communities";
import { useQuery } from "@tanstack/react-query";
import {
  Bookmark,
  CalendarDays,
  Heart,
  MessageCircle,
  Share2,
  Users,
} from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";
import { useAppSession } from "@/features/auth/client/session-query";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { communityUseCases } from "../adapters/composition";
import { CommunityAccessModal } from "../components/community-access-modal";

const TOPICS: PreviewTopicFilter[] = [
  "all",
  "speaking",
  "hsk",
  "culture",
  "writing",
  "beginner",
  "vocabulary",
];

function formatEventDate(iso: string, locale: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function ActionButton({
  icon: Icon,
  label,
  count,
  onClick,
}: {
  icon: typeof Heart;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
      aria-label={label}
    >
      <Icon size={14} />
      {typeof count === "number" ? <span>{count}</span> : null}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export function CommunityPreview() {
  const t = useTranslation("community");
  const locale = useLocale();
  const { data: session, isPending: sessionPending } = useAppSession();
  const [topic, setTopic] = useState<PreviewTopicFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);

  const feedQuery = useQuery({
    queryKey: ["community", "preview-feed", topic],
    queryFn: () => communityUseCases.getPreviewFeed(topic),
  });

  const isSignedIn = Boolean(session?.user);
  const modalVariant = isSignedIn ? "preview" : "auth";

  const openPrompt = () => {
    if (sessionPending) return;
    setModalOpen(true);
  };

  return (
    <div className="mx-auto max-w-[760px] space-y-5 pb-8">
      <div className="rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--primary)]">
          {t("preview.eyebrow")}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
          {t("preview.title")}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
          {t("preview.subtitle")}
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
          <span className="size-1.5 rounded-full bg-amber-500" />
          {t("preview.readOnlyBadge")}
        </div>
      </div>

      <div className="sticky top-[72px] z-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-black text-[var(--ink)]">
            {t("preview.forYou")}
          </p>
          <span className="text-xs text-[var(--muted)]">
            {t("preview.previewBadge")}
          </span>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {TOPICS.map((item) => {
            const active = topic === item;
            const label =
              item === "all" ? t("preview.filterAll") : t(`focus.${item}`);
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTopic(item)}
                className={`min-h-[34px] whitespace-nowrap rounded-full border px-3 text-xs font-bold transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {feedQuery.isLoading ? (
        <div className="space-y-3">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <div
              key={k}
              className="h-44 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : feedQuery.isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {t("loadError")}
        </div>
      ) : (feedQuery.data?.length ?? 0) === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <p className="text-sm text-[var(--muted)]">{t("preview.empty")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedQuery.data?.map((item) => (
            <PreviewCard
              key={`${item.kind}-${item.id}`}
              item={item}
              locale={locale}
              onAction={openPrompt}
            />
          ))}
        </div>
      )}

      <div className="rounded-[24px] border border-[var(--line)] bg-[linear-gradient(120deg,color-mix(in_srgb,var(--primary)_10%,var(--surface)),var(--surface)_75%)] p-5 sm:p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-base font-black text-[var(--ink)]">
            {t("preview.guestCtaTitle")}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("preview.guestCtaDesc")}
          </p>
        </div>
        {isSignedIn ? (
          <Link
            href="/community"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
          >
            {t("preview.openFull")}
          </Link>
        ) : (
          <Link
            href={"/signup?next=/community" as any}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
          >
            {t("preview.register")}
          </Link>
        )}
      </div>

      <CommunityAccessModal
        open={modalOpen}
        variant={modalVariant}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

function PreviewCard({
  item,
  locale,
  onAction,
}: {
  item: PreviewFeedItem;
  locale: string;
  onAction: () => void;
}) {
  const t = useTranslation("community");

  if (item.kind === "spotlight") {
    return (
      <article className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)]">
          {t("preview.spotlight")}
        </p>
        <div className="mt-3 flex items-start gap-3">
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white font-black"
            style={{ backgroundColor: item.color }}
            aria-hidden
          >
            {item.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base font-black text-[var(--ink)]">
              {item.name}
            </h3>
            <p className="text-xs text-[var(--muted)]">#{item.tag}</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {item.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <Users size={14} /> {t("members", { count: item.memberCount })}
              </span>
              <button
                type="button"
                onClick={onAction}
                className="min-h-[34px] rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
              >
                {t("join")}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (item.kind === "event") {
    return (
      <article className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-6 items-center rounded-full px-2 text-[10px] font-bold text-white"
            style={{ backgroundColor: item.communityColor }}
          >
            {item.communityName}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
            {t("preview.eventLabel")}
          </span>
        </div>
        <h3 className="mt-3 text-base font-black text-[var(--ink)]">
          {item.title}
        </h3>
        <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <CalendarDays size={14} /> {formatEventDate(item.date, locale)}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--muted)]">
            {t("goingCount", { count: item.goingCount })}
          </span>
          <ActionButton
            icon={CalendarDays}
            label={t("notGoing")}
            onClick={onAction}
          />
          <ActionButton
            icon={Share2}
            label={t("preview.actionShare")}
            onClick={onAction}
          />
        </div>
      </article>
    );
  }

  // discussion
  return (
    <article className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--bg)] border border-[var(--line)] text-sm font-bold text-[var(--ink)]">
            {item.author.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--ink)] truncate">
              {item.author}{" "}
              <span className="font-normal text-[var(--muted)]">
                {item.handle}
              </span>
            </p>
            <p className="text-xs text-[var(--muted)]">
              <span
                className="font-semibold"
                style={{ color: item.communityColor }}
              >
                {item.communityName}
              </span>{" "}
              · {item.time}
            </p>
          </div>
        </div>
      </div>

      <h3 className="mt-3 text-base font-black text-[var(--ink)]">
        {item.title}
      </h3>
      <p className="mt-1 text-sm leading-7 text-[var(--muted)] whitespace-pre-line">
        {item.body}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ActionButton
          icon={Heart}
          label={t("preview.actionLike")}
          count={item.likes}
          onClick={onAction}
        />
        <ActionButton
          icon={MessageCircle}
          label={t("preview.actionComment")}
          count={item.replies}
          onClick={onAction}
        />
        <ActionButton
          icon={Bookmark}
          label={t("preview.actionSave")}
          onClick={onAction}
        />
        <ActionButton
          icon={Share2}
          label={t("preview.actionShare")}
          onClick={onAction}
        />
      </div>
    </article>
  );
}
