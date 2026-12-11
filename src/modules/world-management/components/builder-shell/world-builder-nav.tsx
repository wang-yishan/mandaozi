"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { WORLD_BUILDER_SECTIONS } from "./builder-sections";

function WorldBuilderNavInner({
  worldId,
  className,
  onNavigate,
}: {
  worldId: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav
      className={
        className ??
        "flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
      }
      aria-label="World builder sections"
    >
      {WORLD_BUILDER_SECTIONS.map((section) => {
        const href = section.slug
          ? `/admin/worlds/${worldId}/${section.slug}`
          : `/admin/worlds/${worldId}`;
        const active = pathname === href;
        return (
          <Link
            key={section.slug}
            href={href}
            onClick={onNavigate}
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

export function WorldBuilderNav(props: { worldId: string; className?: string; onNavigate?: () => void }) {
  return (<Suspense fallback={null}><WorldBuilderNavInner {...props} /></Suspense>);
}
