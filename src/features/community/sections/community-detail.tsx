"use client";

import { ArrowLeft, Mail, Phone, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { Link, usePathname } from "@/i18n/navigation";
import { CommunityAccessModal } from "../components/community-access-modal";
import {
  CommunityLinkIcon,
  communityLinkIconAccent,
} from "../components/community-link-icon";
import {
  useCommunity,
  useCommunityMembers,
  useJoinCommunity,
  useLeaveCommunity,
} from "../hooks/use-community";
import { useCommunityAuthGate } from "../hooks/use-community-auth-gate";
import { communityLinkAnchorProps } from "../lib/community-links";
import type { CommunityTab } from "../types/community";
import { DiscussionThread } from "./discussion-thread";
import { EventsPanel } from "./events-panel";

const TABS: CommunityTab[] = ["About", "Members", "Discussions", "Events"];

function isTab(v: string | null): v is CommunityTab {
  return (
    v === "About" || v === "Members" || v === "Discussions" || v === "Events"
  );
}

export function CommunityDetail({ communityId }: { communityId: string }) {
  const t = useTranslation("community");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<CommunityTab>(
    isTab(tabParam) ? tabParam : "About",
  );

  const { data: community, isLoading, isError } = useCommunity(communityId);
  const members = useCommunityMembers(communityId);
  const join = useJoinCommunity();
  const leave = useLeaveCommunity();
  const gate = useCommunityAuthGate();
  const busy = join.isPending || leave.isPending;

  const setTab = (tab: CommunityTab) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-40 rounded-xl bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
        <div className="h-48 rounded-[28px] bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
        <div className="h-64 rounded-[24px] bg-[var(--surface)] border border-[var(--line)] animate-pulse" />
      </div>
    );
  }

  if (isError || !community) {
    return (
      <div className="space-y-4">
        <Link
          href="/community"
          className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:underline"
        >
          <ArrowLeft className="size-4" /> {t("backToList")}
        </Link>
        <div className="rounded-[24px] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <h1 className="text-xl font-black text-[var(--ink)]">
            {t("notFoundTitle")}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {t("notFoundDesc")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <Link
        href="/community"
        className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)] hover:underline"
      >
        <ArrowLeft className="size-4" /> {t("backToList")}
      </Link>

      <section className="relative overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(circle at top right, ${community.color}, transparent 45%)`,
          }}
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <div
              className="h-14 w-14 shrink-0 rounded-2xl grid place-items-center text-white font-black text-lg"
              style={{ backgroundColor: community.color }}
              aria-hidden
            >
              {community.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
                #{community.tag}
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-[var(--ink)] sm:text-4xl">
                {community.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[var(--muted)] sm:text-base">
                {community.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg)] border border-[var(--line)] px-3 py-1 text-xs font-semibold text-[var(--muted)]">
                  <Users size={14} />{" "}
                  {t("members", { count: community.memberCount })}
                </span>
                {community.languages.map((lang) => (
                  <span
                    key={lang}
                    className="rounded-full bg-[var(--surface)] border border-[var(--line)] px-3 py-1 text-xs font-semibold text-[var(--ink)]"
                  >
                    {t(`language.${lang}`)}
                  </span>
                ))}
                {community.focus.map((f) => (
                  <span
                    key={f}
                    className="rounded-full bg-[var(--bg)] border border-[var(--line)] px-3 py-1 text-xs font-semibold text-[var(--muted)]"
                  >
                    {t(`focus.${f}`)}
                  </span>
                ))}
              </div>
              {community.links.length > 0 ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {community.links.map((link, index) => (
                    <a
                      key={`${link.url}-${index}`}
                      {...communityLinkAnchorProps(link)}
                      className="inline-flex min-h-[36px] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
                    >
                      <CommunityLinkIcon
                        icon={link.icon}
                        className={`size-3.5 shrink-0 ${communityLinkIconAccent(link.icon)}`}
                      />
                      <span className="max-w-[160px] truncate">
                        {link.label}
                      </span>
                    </a>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
          <div className="shrink-0">
            {community.joined ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  gate.requireAuth(() => leave.mutate(community.id))
                }
                className="min-h-[44px] px-5 rounded-full border border-[var(--line)] bg-[var(--bg)] text-sm font-bold text-[var(--ink)] hover:bg-[var(--surface)] disabled:opacity-60"
              >
                {t("leave")}
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  gate.requireAuth(() => join.mutate(community.id))
                }
                className="min-h-[44px] px-5 rounded-full bg-[var(--primary)] text-white text-sm font-bold disabled:opacity-60"
              >
                {t("join")}
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = activeTab === tab;
          const label =
            tab === "About"
              ? t("tabs.about")
              : tab === "Members"
                ? t("tabs.members")
                : tab === "Discussions"
                  ? t("tabs.discussions")
                  : t("tabs.events");
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setTab(tab)}
              className={`min-h-[40px] px-4 rounded-full text-sm font-bold whitespace-nowrap border transition ${
                active
                  ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                  : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {activeTab === "About" && (
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
            <div>
              <h2 className="text-lg font-black text-[var(--ink)]">
                {t("aboutTitle")}
              </h2>
              <p className="mt-2 text-sm leading-7 text-[var(--muted)] whitespace-pre-line">
                {community.about}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                {t("rulesTitle")}
              </h3>
              {community.rules.length === 0 ? (
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {t("noRules")}
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {community.rules.map((rule, i) => (
                    <li
                      key={`${i}-${rule}`}
                      className="flex gap-3 text-sm text-[var(--muted)]"
                    >
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--primary-soft)] text-[10px] font-bold text-[var(--primary)]">
                        {i + 1}
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {community.founders.length > 0 ? (
              <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5">
                <h3 className="text-sm font-bold text-[var(--ink)]">
                  {t("foundersTitle")}
                </h3>
                <ul className="mt-3 space-y-3">
                  {community.founders.map((f, i) => (
                    <li
                      key={`${f.name}-${i}`}
                      className="flex items-center gap-3"
                    >
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-[var(--bg)] border border-[var(--line)] text-xs font-bold text-[var(--ink)]">
                        {f.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--ink)] truncate">
                          {f.name}
                        </p>
                        <p className="text-xs text-[var(--muted)] truncate">
                          {f.role || "Founder"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5">
              <h3 className="text-sm font-bold text-[var(--ink)]">
                {t("contactTitle")}
              </h3>
              <div className="mt-3 space-y-2 text-sm text-[var(--muted)]">
                <p className="flex items-center gap-2">
                  <Mail size={15} className="shrink-0" />
                  <span className="truncate">
                    {community.contact.email || "-"}
                  </span>
                </p>
                {community.contact.phone ? (
                  <p className="flex items-center gap-2">
                    <Phone size={15} className="shrink-0" />
                    <span className="truncate">{community.contact.phone}</span>
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "Members" && (
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-black text-[var(--ink)]">
              {t("tabs.members")}
            </h2>
            <span className="text-sm text-[var(--muted)]">
              {t("members", { count: community.memberCount })}
            </span>
          </div>
          {members.isLoading ? (
            <div className="mt-4 space-y-3">
              {["sk-0", "sk-1", "sk-2", "sk-3"].map((k) => (
                <div
                  key={k}
                  className="h-12 rounded-xl bg-[var(--bg)] animate-pulse"
                />
              ))}
            </div>
          ) : (members.data?.length ?? 0) === 0 ? (
            <p className="mt-4 text-sm text-[var(--muted)]">{t("noMembers")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--line)]">
              {members.data?.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--bg)] border border-[var(--line)] text-sm font-bold text-[var(--ink)]">
                      {m.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink)] truncate">
                        {m.name}
                      </p>
                      <p className="text-xs text-[var(--muted)] truncate">
                        {m.handle}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--bg)] border border-[var(--line)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                    {m.role}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {activeTab === "Discussions" && (
        <DiscussionThread
          communityId={community.id}
          joined={community.joined}
        />
      )}

      {activeTab === "Events" && <EventsPanel communityId={community.id} />}
      <CommunityAccessModal
        open={gate.modalOpen}
        variant="auth"
        onClose={gate.closeModal}
      />
    </div>
  );
}
