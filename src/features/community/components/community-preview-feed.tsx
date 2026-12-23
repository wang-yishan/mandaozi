"use client";

import { useState } from "react";
import { useAppSession } from "@/features/auth/client/session-query";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { CommunityAccessModal } from "./community-access-modal";
import { PreviewGroupsPanel } from "./preview-groups-panel";
import { PreviewPostsPanel } from "./preview-posts-panel";

type FeedMode = "guest" | "member";
type PreviewTab = "groups" | "posts";

export function CommunityPreviewFeed({ mode }: { mode: FeedMode }) {
  const t = useTranslation("community");
  const { data: session, isPending: sessionPending } = useAppSession();
  const [tab, setTab] = useState<PreviewTab>("groups");
  const [modalOpen, setModalOpen] = useState(false);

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

      <div className="sticky top-[72px] z-10 rounded-2xl border border-[var(--line)] bg-[var(--surface)]/95 p-2 backdrop-blur">
        <div
          className="grid grid-cols-2 gap-2"
          role="tablist"
          aria-label={t("preview.eyebrow")}
        >
          <TabButton
            active={tab === "groups"}
            onClick={() => setTab("groups")}
            label={t("preview.tabs.groups")}
          />
          <TabButton
            active={tab === "posts"}
            onClick={() => setTab("posts")}
            label={t("preview.tabs.posts")}
          />
        </div>
      </div>

      {tab === "groups" ? (
        <PreviewGroupsPanel />
      ) : (
        <PreviewPostsPanel mode={mode} onGuestAction={openPrompt} />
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

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`min-h-[42px] rounded-xl px-4 text-sm font-bold transition ${
        active
          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
          : "text-[var(--muted)] hover:text-[var(--ink)]"
      }`}
    >
      {label}
    </button>
  );
}
