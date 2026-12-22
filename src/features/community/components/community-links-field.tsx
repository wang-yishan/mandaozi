"use client";

import type { CommunityLinkDTO } from "@mandaozi/shared";
import { communityLinkSchema } from "@mandaozi/shared";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import {
  COMMUNITY_LINK_ICON_OPTIONS,
  defaultLinkLabel,
  MAX_COMMUNITY_LINKS,
} from "../lib/community-links";
import {
  CommunityLinkIcon,
  communityLinkIconAccent,
} from "./community-link-icon";

export type CommunityLinkDraft = {
  id: string;
  label: string;
  url: string;
  icon: CommunityLinkDTO["icon"];
};

export function createEmptyCommunityLinkDraft(id: string): CommunityLinkDraft {
  return { id, label: "Discord", url: "", icon: "discord" };
}

type Props = {
  links: CommunityLinkDraft[];
  onChange: (links: CommunityLinkDraft[]) => void;
  showErrors?: boolean;
};

const inputClass =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)] placeholder:text-[var(--muted)]";

export function CommunityLinksField({ links, onChange, showErrors }: Props) {
  const t = useTranslation("community");

  const update = (id: string, patch: Partial<CommunityLinkDraft>) => {
    onChange(
      links.map((link) => (link.id === id ? { ...link, ...patch } : link)),
    );
  };

  const remove = (id: string) => {
    onChange(links.filter((link) => link.id !== id));
  };

  const add = () => {
    if (links.length >= MAX_COMMUNITY_LINKS) return;
    onChange([
      ...links,
      {
        id: `link-${Math.random().toString(36).slice(2, 9)}`,
        label: "",
        url: "",
        icon: "link",
      },
    ]);
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="block text-sm font-semibold text-[var(--ink)]">
          {t("form.links")}
        </p>
        <p className="mt-0.5 text-xs text-[var(--muted)]">
          {t("form.linksHint")}
        </p>
      </div>

      {links.length > 0 ? (
        <div className="space-y-3">
          {links.map((link, index) => {
            const parsed = communityLinkSchema.safeParse({
              label: link.label,
              url: link.url,
              icon: link.icon,
            });
            const issues = !parsed.success
              ? parsed.error.flatten().fieldErrors
              : null;
            const labelError = showErrors ? issues?.label?.[0] : undefined;
            const urlError = showErrors ? issues?.url?.[0] : undefined;

            return (
              <div
                key={link.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">
                    {t("form.linkNumber", { number: index + 1 })}
                  </p>
                  <button
                    type="button"
                    onClick={() => remove(link.id)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--muted)] hover:text-red-600 hover:bg-red-500/10"
                    aria-label={t("form.removeLink")}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    {t("form.removeLink")}
                  </button>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-[var(--ink)]">
                    {t("form.linkIcon")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {COMMUNITY_LINK_ICON_OPTIONS.map((option) => {
                      const active = link.icon === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={active}
                          aria-label={t(option.labelKey)}
                          title={t(option.labelKey)}
                          onClick={() => {
                            const next: Partial<CommunityLinkDraft> = {
                              icon: option.value,
                            };
                            if (
                              !link.label.trim() ||
                              link.label === defaultLinkLabel(link.icon)
                            ) {
                              next.label = defaultLinkLabel(option.value);
                            }
                            update(link.id, next);
                          }}
                          className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border transition ${
                            active
                              ? "border-[var(--primary)] bg-[var(--primary-soft)]"
                              : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--primary)]/40"
                          }`}
                        >
                          <CommunityLinkIcon
                            icon={option.value}
                            className={`size-4 ${active ? "text-[var(--primary)]" : communityLinkIconAccent(option.value)}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${link.id}-label`}
                      className="block text-xs font-semibold text-[var(--ink)]"
                    >
                      {t("form.linkLabel")}
                    </label>
                    <input
                      id={`${link.id}-label`}
                      type="text"
                      value={link.label}
                      onChange={(e) =>
                        update(link.id, { label: e.target.value })
                      }
                      placeholder={t("form.linkLabelPlaceholder")}
                      className={`mt-1 ${inputClass}`}
                      maxLength={40}
                    />
                    {labelError ? (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {labelError}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label
                      htmlFor={`${link.id}-url`}
                      className="block text-xs font-semibold text-[var(--ink)]"
                    >
                      {t("form.linkUrl")}
                    </label>
                    <input
                      id={`${link.id}-url`}
                      type="url"
                      inputMode="url"
                      value={link.url}
                      onChange={(e) => update(link.id, { url: e.target.value })}
                      placeholder={t("form.linkUrlPlaceholder")}
                      className={`mt-1 ${inputClass}`}
                      maxLength={300}
                    />
                    {urlError ? (
                      <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {urlError}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {links.length < MAX_COMMUNITY_LINKS ? (
        <button
          type="button"
          onClick={add}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)]/40"
        >
          <Plus className="size-4" aria-hidden="true" />
          {t("form.addLink")}
        </button>
      ) : null}
    </div>
  );
}
