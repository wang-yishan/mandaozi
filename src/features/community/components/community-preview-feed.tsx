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
  Send,
  Share2,
  Users,
} from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";
import { useAppSession } from "@/features/auth/client/session-query";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { communityUseCases } from "../adapters/composition";
import {
  useAddReply,
  useJoinCommunity,
  useLeaveCommunity,
  useToggleDiscussionLike,
  useToggleDiscussionSave,
  useToggleEventGoing,
} from "../hooks/use-community";
import { communityKeys } from "../lib/query-keys";
import { CommunityAccessModal } from "./community-access-modal";

const TOPICS: PreviewTopicFilter[] = [
  "all",
  "speaking",
  "hsk",
  "culture",
  "writing",
  "beginner",
  "vocabulary",
];

type FeedMode = "guest" | "member";

type ActionButtonProps = {
  icon: typeof Heart;
  label: string;
  count?: number;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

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
  active,
  disabled,
  onClick,
}: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={active}
      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition disabled:opacity-60 ${
        active
          ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
          : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
      }`}
    >
      <Icon size={14} />
      {typeof count === "number" ? <span>{count}</span> : null}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
}

export function CommunityPreviewFeed({ mode }: { mode: FeedMode }) {
  const t = useTranslation("community");
  const locale = useLocale();
  const { data: session, isPending: sessionPending } = useAppSession();
  const [topic, setTopic] = useState<PreviewTopicFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);

  const feedQuery = useQuery({
    queryKey: communityKeys.previewFeed(topic),
    queryFn: () => communityUseCases.getPreviewFeed(topic),
  });

  const isSignedIn = Boolean(session?.user);
  const showGuestModal = mode === "guest";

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
        {mode === "guest" ? (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
            <span className="size-1.5 rounded-full bg-amber-500" />
            {t("preview.readOnlyBadge")}
          </div>
        ) : null}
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
              mode={mode}
              onGuestAction={openPrompt}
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
        {mode === "member" || isSignedIn ? (
          <Link
            href="/dashboard/community"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
          >
            {t("preview.openFull")}
          </Link>
        ) : (
          <Link
            href={"/signup?next=/dashboard/community" as any}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white"
          >
            {t("preview.register")}
          </Link>
        )}
      </div>

      {showGuestModal ? (
        <CommunityAccessModal
          open={modalOpen}
          variant="auth"
          onClose={() => setModalOpen(false)}
        />
      ) : null}
    </div>
  );
}

function PreviewCard({
  item,
  locale,
  mode,
  onGuestAction,
}: {
  item: PreviewFeedItem;
  locale: string;
  mode: FeedMode;
  onGuestAction: () => void;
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
              {mode === "guest" ? (
                <button
                  type="button"
                  onClick={onGuestAction}
                  className="min-h-[34px] rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white"
                >
                  {t("join")}
                </button>
              ) : (
                <SpotlightJoinButton
                  communityId={item.communityId}
                  joined={item.joined}
                />
              )}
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
          {mode === "guest" ? (
            <>
              <ActionButton
                icon={CalendarDays}
                label={t("notGoing")}
                onClick={onGuestAction}
              />
              <ActionButton
                icon={Share2}
                label={t("preview.actionShare")}
                onClick={onGuestAction}
              />
            </>
          ) : (
            <EventActions
              eventId={item.id}
              communityId={item.communityId}
              going={item.going}
            />
          )}
        </div>
      </article>
    );
  }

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

      {mode === "guest" ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <ActionButton
            icon={Heart}
            label={t("preview.actionLike")}
            count={item.likes}
            onClick={onGuestAction}
          />
          <ActionButton
            icon={MessageCircle}
            label={t("preview.actionComment")}
            count={item.replies}
            onClick={onGuestAction}
          />
          <ActionButton
            icon={Bookmark}
            label={t("preview.actionSave")}
            onClick={onGuestAction}
          />
          <ActionButton
            icon={Share2}
            label={t("preview.actionShare")}
            onClick={onGuestAction}
          />
        </div>
      ) : (
        <DiscussionActions item={item} />
      )}
    </article>
  );
}

function SpotlightJoinButton({
  communityId,
  joined,
}: {
  communityId: string;
  joined: boolean;
}) {
  const t = useTranslation("community");
  const join = useJoinCommunity();
  const leave = useLeaveCommunity();
  const busy = join.isPending || leave.isPending;

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() =>
        joined ? leave.mutate(communityId) : join.mutate(communityId)
      }
      className={`min-h-[34px] rounded-full px-4 text-xs font-bold disabled:opacity-60 ${
        joined
          ? "border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]"
          : "bg-[var(--primary)] text-white"
      }`}
    >
      {joined ? t("leave") : t("join")}
    </button>
  );
}

function EventActions({
  eventId,
  communityId,
  going,
}: {
  eventId: string;
  communityId: string;
  going: boolean;
}) {
  const t = useTranslation("community");
  const toggleGoing = useToggleEventGoing(communityId);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = `${window.location.origin}/community/${communityId}?tab=Events`;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <>
      <ActionButton
        icon={CalendarDays}
        label={going ? t("going") : t("notGoing")}
        active={going}
        disabled={toggleGoing.isPending}
        onClick={() => toggleGoing.mutate(eventId)}
      />
      <ActionButton
        icon={Share2}
        label={copied ? t("preview.shareCopied") : t("preview.actionShare")}
        onClick={() => void share()}
      />
    </>
  );
}

function DiscussionActions({
  item,
}: {
  item: Extract<PreviewFeedItem, { kind: "discussion" }>;
}) {
  const t = useTranslation("community");
  const toggleLike = useToggleDiscussionLike(item.communityId);
  const toggleSave = useToggleDiscussionSave(item.communityId);
  const addReply = useAddReply(item.communityId);
  const [composerOpen, setComposerOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [copied, setCopied] = useState(false);

  const submitReply = async () => {
    const trimmed = replyText.trim();
    if (!trimmed || addReply.isPending) return;
    await addReply.mutateAsync({
      discussionId: item.id,
      input: { body: trimmed },
    });
    setReplyText("");
    setComposerOpen(false);
  };

  const share = async () => {
    const url = `${window.location.origin}/community/${item.communityId}?tab=Discussions`;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <ActionButton
          icon={Heart}
          label={t("preview.actionLike")}
          count={item.likes}
          active={item.liked}
          disabled={toggleLike.isPending}
          onClick={() => toggleLike.mutate(item.id)}
        />
        <ActionButton
          icon={MessageCircle}
          label={t("preview.actionComment")}
          count={item.replies}
          active={composerOpen}
          onClick={() => setComposerOpen((v) => !v)}
        />
        <ActionButton
          icon={Bookmark}
          label={
            item.saved ? t("preview.actionSaved") : t("preview.actionSave")
          }
          active={item.saved}
          disabled={toggleSave.isPending}
          onClick={() => toggleSave.mutate(item.id)}
        />
        <ActionButton
          icon={Share2}
          label={copied ? t("preview.shareCopied") : t("preview.actionShare")}
          onClick={() => void share()}
        />
      </div>

      {composerOpen ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3">
          <label htmlFor={`reply-${item.id}`} className="sr-only">
            {t("reply")}
          </label>
          <textarea
            id={`reply-${item.id}`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={t("preview.commentPlaceholder")}
            maxLength={500}
            rows={3}
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)] resize-y"
          />
          <div className="mt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setComposerOpen(false);
                setReplyText("");
              }}
              className="min-h-[36px] rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-semibold text-[var(--muted)]"
            >
              {t("cancel")}
            </button>
            <button
              type="button"
              disabled={addReply.isPending || !replyText.trim()}
              onClick={() => void submitReply()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white disabled:opacity-60"
            >
              <Send size={14} />
              {addReply.isPending ? t("sending") : t("sendReply")}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
