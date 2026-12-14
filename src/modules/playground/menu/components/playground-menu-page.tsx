"use client";

import { useTranslation } from "@/i18n/hooks";

import { PLAYGROUND_OPTIONS } from "../data/playground-options";
import { PlaygroundOptionCard } from "./playground-option-card";

export function PlaygroundMenuPage() {
  const t = useTranslation("playground");

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Playground
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            {t("menu.title")}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            {t("menu.subtitle")}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLAYGROUND_OPTIONS.map((option) => (
            <PlaygroundOptionCard key={option.id} option={option} />
          ))}
        </div>
      </div>
    </main>
  );
}
