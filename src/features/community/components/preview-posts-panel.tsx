"use client";

import type { PreviewPostItem } from "@mandaozi/business/communities";
import { searchPreviewPosts } from "@mandaozi/business/communities";
import { Bookmark, Heart, MessageCircle, Send, Share2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import {
  useAddReply,
  usePreviewPosts,
  useToggleDiscussionLike,
  useToggleDiscussionSave,
} from "../hooks/use-community";

type FeedMode = "guest" | "member";

type Props = {
  mode: FeedMode;
  onGuestAction: () => void;
};

export function PreviewPostsPanel({ mode, onGuestAction }: Props) {
  const t = useTranslation("community");
  const [query, setQuery] = useState("");
  const postsQuery = usePreviewPosts();

  const posts = useMemo(
    () => searchPreviewPosts(postsQuery.data ?? [], query),
    [postsQuery.data, query],
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <label className="flex items-center gap-2 h-11 px-3 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
          <MessageCircle size={16} className="text-[var(--muted)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("preview.postSearchPlaceholder")}
            className="flex-1 bg-transparent outline-none text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
            aria-label={t("preview.postSearchPlaceholder")}
          />
        </label>
        <p className="mt-2 text-xs text-[var(--muted)]">
          {t("preview.postSearchHint")}
        </p>
      </div>

      {postsQuery.isLoading ? (
        <div className="space-y-3">
          {["sk-1", "sk-2", "sk-3"].map((k) => (
            <div
              key={k}
              className="h-44 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] animate-pulse"
            />
          ))}
        </div>
      ) : postsQuery.isError ? (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {t("loadError")}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <p className="text-sm text-[var(--muted)]">
            {t("preview.emptyPosts")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((item) => (
            <PostCard
              key={item.id}
              item={item}
              mode={mode}
              onGuestAction={onGuestAction}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PostCard({
  item,
  mode,
  onGuestAction,
}: {
  item: PreviewPostItem;
  mode: FeedMode;
  onGuestAction: () => void;
}) {
  const t = useTranslation("community");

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
              <Link
                href={`/community/${item.communityId}?tab=Discussions` as any}
                className="font-semibold hover:underline"
                style={{ color: item.communityColor }}
              >
                {item.communityName}
              </Link>{" "}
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

type ActionButtonProps = {
  icon: typeof Heart;
  label: string;
  count?: number;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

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
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

function DiscussionActions({ item }: { item: PreviewPostItem }) {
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
        <div className="flex items-end gap-2">
          <label className="flex-1">
            <span className="sr-only">{t("preview.actionComment")}</span>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={t("preview.commentPlaceholder")}
              rows={2}
              className="w-full resize-none rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
            />
          </label>
          <button
            type="button"
            onClick={() => void submitReply()}
            disabled={addReply.isPending || !replyText.trim()}
            className="mb-0.5 inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 text-xs font-bold text-white disabled:opacity-60"
          >
            <Send size={14} />
            {addReply.isPending ? t("sending") : t("sendReply")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
