"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WORLD_BUILDER_SECTIONS } from "./builder-sections";

export function WorldBuilderNav({ worldId }: { worldId: string }) {
  const pathname = usePathname();
  return (
    <nav
      className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
      aria-label="World builder sections"
    >
      {WORLD_BUILDER_SECTIONS.map((section) => {
        const href = section.slug ? `/admin/worlds/${worldId}/${section.slug}` : `/admin/worlds/${worldId}`;
        const active = pathname === href;
        return (
          <Link
            key={section.slug}
            href={href}
            className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition ${
              active
                ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
            }`}
          >
            {section.label}
          </Link>
        );
      })}
    </nav>
  );
}
