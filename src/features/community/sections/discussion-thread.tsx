"use client";

import { Heart, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { CommunityAccessModal } from "../components/community-access-modal";
import {
  useAddReply,
  useCommunityDiscussions,
  useCreateDiscussion,
  useToggleDiscussionLike,
} from "../hooks/use-community";
import { useCommunityAuthGate } from "../hooks/use-community-auth-gate";

export function DiscussionThread({
  communityId,
  joined,
}: {
  communityId: string;
  joined: boolean;
}) {
  const t = useTranslation("community");
  const { data, isLoading, isError } = useCommunityDiscussions(communityId);
  const create = useCreateDiscussion(communityId);
  const toggleLike = useToggleDiscussionLike(communityId);
  const addReply = useAddReply(communityId);
  const gate = useCommunityAuthGate();

  const [openComposer, setOpenComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const submitDiscussion = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    if (!trimmedTitle || !trimmedBody) return;
    if (!gate.isAuthed) {
      gate.requireAuth(() => {});
      return;
    }
    await create.mutateAsync({ title: trimmedTitle, body: trimmedBody });
    setTitle("");
    setBody("");
    setOpenComposer(false);
  };

  const submitReply = async (discussionId: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    if (!gate.isAuthed) {
      gate.requireAuth(() => {});
      return;
    }
    await addReply.mutateAsync({ discussionId, input: { body: trimmed } });
    setReplyText("");
    setReplyFor(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-black text-[var(--ink)]">
          {t("discussionsTitle")}
        </h2>
        <button
          type="button"
          onClick={() => gate.requireAuth(() => setOpenComposer((v) => !v))}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 self-start rounded-full bg-[var(--primary)] px-4 text-sm font-bold text-white"
        >
          <MessageCircle size={16} />
          {t("startDiscussion")}
        </button>
      </div>

      {openComposer && (
        <form
          onSubmit={submitDiscussion}
          className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3"
        >
          {!joined ? (
            <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2">
              {t("join")} to participate fully — you can still post in this
              local demo.
            </p>
          ) : null}
          <div>
            <label
              htmlFor="discussion-title"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              {t("discussionTitleLabel")}
            </label>
            <input
              id="discussion-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("discussionTitlePlaceholder")}
              maxLength={100}
              className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
            />
          </div>
          <div>
            <label
              htmlFor="discussion-body"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              {t("discussionBodyLabel")}
            </label>
            <textarea
              id="discussion-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t("discussionBodyPlaceholder")}
              maxLength={1000}
              rows={4}
              className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)] resize-y"
            />
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => setOpenComposer(false)}
              className="min-h-[40px] px-4 rounded-full border border-[var(--line)] bg-[var(--bg)] text-sm font-semibold text-[var(--muted)]"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={create.isPending || !title.trim() || !body.trim()}
              className="min-h-[40px] px-4 rounded-full bg-[var(--primary)] text-white text-sm font-bold disabled:opacity-60"
            >
              {create.isPending ? t("posting") : t("postDiscussion")}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {["sk-0", "sk-1", "sk-2"].map((k) => (
            <div
              key={k}
              className="h-32 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] animate-pulse"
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
            <MessageCircle className="size-6" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[var(--ink)]">
            {t("noDiscussions")}
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("noDiscussionsDesc")}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.map((d) => {
            const repliesOpen = replyFor === d.id;
            return (
              <article
                key={d.id}
                className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--bg)] border border-[var(--line)] text-sm font-bold text-[var(--ink)]">
                      {d.author.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)] truncate">
                        {d.author}{" "}
                        <span className="font-normal text-[var(--muted)]">
                          {d.handle}
                        </span>
                      </p>
                      <p className="text-xs text-[var(--muted)]">{d.time}</p>
                    </div>
                  </div>
                </div>

                <h3 className="mt-3 text-base font-black text-[var(--ink)]">
                  {d.title}
                </h3>
                <p className="mt-1 text-sm leading-7 text-[var(--muted)] whitespace-pre-line">
                  {d.body}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      gate.requireAuth(() => toggleLike.mutate(d.id))
                    }
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                      d.liked
                        ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-300"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
                    }`}
                    aria-pressed={d.liked}
                    aria-label={t("likes", { count: d.likes })}
                  >
                    <Heart
                      size={14}
                      className={d.liked ? "fill-current" : ""}
                    />
                    <span>{d.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      gate.requireAuth(() => {
                        setReplyFor((v) => (v === d.id ? null : d.id));
                        setReplyText("");
                      })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)]"
                  >
                    <MessageCircle size={14} />
                    <span>{t("replies", { count: d.replies.length })}</span>
                  </button>
                </div>

                {d.replies.length > 0 && (
                  <div className="mt-4 space-y-3 border-t border-[var(--line)] pt-4">
                    {d.replies.map((r) => (
                      <div key={r.id} className="flex gap-3">
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--bg)] border border-[var(--line)] text-[11px] font-bold text-[var(--ink)]">
                          {r.author.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-[var(--ink)]">
                            {r.author}{" "}
                            <span className="font-normal text-[var(--muted)]">
                              · {r.time}
                            </span>
                          </p>
                          <p className="mt-0.5 text-sm text-[var(--muted)] whitespace-pre-line">
                            {r.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {repliesOpen && (
                  <div className="mt-4 flex items-end gap-2">
                    <label className="flex-1">
                      <span className="sr-only">{t("reply")}</span>
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={t("replyPlaceholder")}
                        rows={2}
                        maxLength={500}
                        className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)] resize-y"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={addReply.isPending || !replyText.trim()}
                      onClick={() => submitReply(d.id)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-60"
                    >
                      <Send size={14} />
                      {addReply.isPending ? t("sending") : t("sendReply")}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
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
