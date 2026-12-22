"use client";

import { Users } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import {
  CommunityLinkIcon,
  communityLinkIconAccent,
} from "../components/community-link-icon";
import { communityLinkAnchorProps } from "../lib/community-links";
import type { Community } from "../types/community";

type Props = {
  community: Community;
  onJoin: (id: string) => void;
  onLeave: (id: string) => void;
  busy?: boolean;
};

export function CommunityCard({ community, onJoin, onLeave, busy }: Props) {
  const t = useTranslation("community");
  const c = community;

  return (
    <article className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 flex flex-col gap-3 shadow-sm">
      <div className="flex items-start gap-3">
        <div
          className="h-11 w-11 shrink-0 rounded-xl grid place-items-center text-white font-black text-sm"
          style={{ backgroundColor: c.color }}
          aria-hidden
        >
          {c.name.slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-black text-[var(--ink)] truncate">
                {c.name}
              </h3>
              <p className="text-xs text-[var(--muted)]">#{c.tag}</p>
            </div>
            {c.joined ? (
              <span className="shrink-0 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] px-2 py-0.5 text-[10px] font-bold">
                {t("joined")}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <p className="text-sm text-[var(--muted)] line-clamp-2 min-h-[40px]">
        {c.description}
      </p>

      <div className="flex flex-wrap gap-1.5">
        {c.languages.map((lang) => (
          <span
            key={lang}
            className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink)]"
          >
            {t(`language.${lang}`)}
          </span>
        ))}
        {c.focus.map((f) => (
          <span
            key={f}
            className="rounded-full border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]"
          >
            {t(`focus.${f}`)}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Users size={14} />
          <span>{t("members", { count: c.memberCount })}</span>
        </div>
        <div className="flex items-center gap-2">
          {c.links.length > 0 ? (
            <div className="flex items-center gap-1">
              {c.links.slice(0, 3).map((link, index) => (
                <a
                  key={`${link.url}-${index}`}
                  {...communityLinkAnchorProps(link)}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] transition hover:border-[var(--primary)]/40"
                >
                  <CommunityLinkIcon
                    icon={link.icon}
                    className={`size-4 ${communityLinkIconAccent(link.icon)}`}
                  />
                </a>
              ))}
            </div>
          ) : null}
          <Link
            href={`/community/${c.id}` as any}
            className="min-h-[36px] px-3 rounded-full border border-[var(--line)] bg-[var(--bg)] text-xs font-bold text-[var(--ink)] inline-flex items-center"
          >
            {t("view")}
          </Link>
          {c.joined ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onLeave(c.id)}
              className="min-h-[36px] px-3 rounded-full border border-[var(--line)] bg-[var(--surface)] text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] disabled:opacity-60"
            >
              {t("leave")}
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => onJoin(c.id)}
              className="min-h-[36px] px-3 rounded-full bg-[var(--primary)] text-white text-xs font-bold disabled:opacity-60"
            >
              {t("join")}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
