"use client";

import {
  BookOpen,
  Headphones,
  Library,
  ListChecks,
  PenLine,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";

import type { PlaygroundOption } from "../types";

function OptionIcon({ icon }: { icon: PlaygroundOption["icon"] }) {
  const className = "size-5";
  switch (icon) {
    case "penLine":
      return <PenLine className={className} aria-hidden="true" />;
    case "bookOpen":
      return <BookOpen className={className} aria-hidden="true" />;
    case "headphones":
      return <Headphones className={className} aria-hidden="true" />;
    case "listChecks":
      return <ListChecks className={className} aria-hidden="true" />;
    case "library":
      return <Library className={className} aria-hidden="true" />;
  }
}

function formatIndex(index: number): string {
  return String(index).padStart(2, "0");
}

export function PlaygroundOptionCard({ option }: { option: PlaygroundOption }) {
  const t = useTranslation("playground");
  const disabled = option.status === "coming-soon" || !option.href;

  const content = (
    <Card
      className={`h-full p-5 transition ${
        disabled
          ? "opacity-70"
          : "hover:border-[var(--primary)] hover:shadow-sm"
      }`}
    >
      <div className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex size-10 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <OptionIcon icon={option.icon} />
          </div>
          <span className="text-xs font-semibold tracking-wide text-muted-foreground">
            {formatIndex(option.index)}
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-foreground">
            {t(option.titleKey)}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t(option.descriptionKey)}
          </p>
        </div>

        <div className="mt-auto pt-2">
          {disabled ? (
            <span className="inline-flex rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-muted-foreground">
              {t("menu.comingSoon")}
            </span>
          ) : (
            <span className="text-sm font-medium text-[var(--primary)]">
              {t("menu.open")} →
            </span>
          )}
        </div>
      </div>
    </Card>
  );

  if (disabled || !option.href) {
    return (
      <div aria-disabled="true" className="text-left">
        {content}
      </div>
    );
  }

  return (
    <Link href={option.href} className="block text-left">
      {content}
    </Link>
  );
}
