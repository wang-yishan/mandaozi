"use client";

import { useTranslation } from "@/i18n/hooks";

export type IdentifierMethod = "phone" | "email";

export function IdentifierToggle({
  value,
  onChange,
}: {
  value: IdentifierMethod;
  onChange: (value: IdentifierMethod) => void;
}) {
  const t = useTranslation("auth");
  const options: { value: IdentifierMethod; label: string }[] = [
    { value: "phone", label: t("toggle.phone") },
    { value: "email", label: t("toggle.email") },
  ];

  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-md border border-[var(--line)] bg-[var(--bg)] p-0.5">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={[
              "h-9 rounded-[4px] px-3 text-sm font-bold transition",
              active
                ? "bg-[var(--surface)] text-[var(--ink)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--ink)]",
            ].join(" ")}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
