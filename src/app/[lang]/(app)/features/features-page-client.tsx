"use client";

import { List, Search } from "lucide-react";
import { useTranslation } from "@/i18n/hooks";
import { useRouter } from "@/i18n/navigation";
import { useState } from "react";
import { CatalogSections } from "@/features/catalog";
import { useLearnerStore } from "@/store/learner-store";

export function FeaturesPageClient() {
  const t = useTranslation("common");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const layout = useLearnerStore((s) => s.moreMenuLayout);
  const setLayout = useLearnerStore((s) => s.setMoreMenuLayout);
  const intensiveEnrolled = useLearnerStore((s) => s.intensiveEnrolled);

  return (
    <section className="max-w-[980px] mx-auto space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">{t("catalog")}</p>
          <h1 className="text-[28px] font-black leading-tight mt-1">
            {t("allFeatures")}
          </h1>
          <p className="text-[var(--muted)]">
            {t("allFeaturesDesc")}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 space-y-3">
        <label className="flex items-center gap-2 h-11 px-3 rounded-xl bg-[var(--bg)] border border-[var(--line)]">
          <Search size={16} className="text-[var(--muted)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchFeature")}
            className="flex-1 bg-transparent outline-none text-sm"
            aria-label={t("searchFeaturesAria")}
          />
        </label>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[var(--muted)] mr-auto">
            {t("layout")}
          </span>
          {(
            [
              { id: "grid-2", label: t("twoCol") },
              { id: "grid-3", label: t("threeCol") },
              { id: "grid-4", label: t("fourCol") },
              { id: "list", label: t("list") },
            ] as const
          ).map((opt) => {
            const active = layout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLayout(opt.id)}
                className={`min-h-[36px] px-3 rounded-full text-xs font-bold border transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <CatalogSections
        query={query}
        layout={layout}
        onItemSelect={(item) => router.push(item.actionHref as any)}
        intensiveEnrolled={intensiveEnrolled}
      />
    </section>
  );
}
