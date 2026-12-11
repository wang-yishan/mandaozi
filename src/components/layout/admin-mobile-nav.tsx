"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ADMIN_NAV_ITEM } from "@/components/layout/desktop-sidebar";

export const ADMIN_MOBILE_NAV_LIMIT = 4;

const MOBILE_LABELS: Record<string, string> = {
  "admin-dashboard": "Dashboard",
  "admin-worlds": "Worlds",
  "admin-online-class": "Classes",
  "admin-online-class-registrations": "Registrations",
  "admin-class-batch": "Class & Batch",
  "admin-programs": "Programs",
  "admin-batches": "Batches",
  "admin-curriculum": "Curriculum",
  "admin-roadmaps-builder": "Roadmaps",
  "admin-dictionary": "Dictionary",
  "admin-rbac": "RBAC",
};

function AdminMobileNavInner({
  onOpenMore,
  moreActive = false,
}: {
  onOpenMore?: () => void;
  moreActive?: boolean;
}) {
  const pathname = usePathname();
  const items = ADMIN_NAV_ITEM.children.slice(0, ADMIN_MOBILE_NAV_LIMIT);

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--line)] bg-[var(--nav)] backdrop-blur"
      style={{ paddingBottom: "var(--safe-area-inset-bottom)" }}
    >
      <div
        className={`grid ${onOpenMore ? "grid-cols-5" : "grid-cols-4"} max-w-[720px] mx-auto`}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const nested = item.children ?? [];
          const active =
            pathname === item.href ||
            (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)) ||
            nested.some(
              (n) =>
                pathname === n.href ||
                (n.href !== "/admin" && pathname.startsWith(`${n.href}/`)),
            );

          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex flex-col items-center justify-center min-h-[72px] gap-0.5"
            >
              <span
                className="w-[48px] h-[28px] rounded-full grid place-items-center"
                style={{
                  background: active ? "var(--primary-soft)" : "transparent",
                }}
              >
                {Icon ? (
                  <Icon
                    size={22}
                    color={active ? "var(--primary)" : "var(--muted)"}
                  />
                ) : null}
              </span>
              <span
                className="text-[11px] font-bold text-center leading-tight px-1 max-w-full line-clamp-2"
                style={{
                  color: active ? "var(--primary)" : "var(--muted)",
                }}
              >
                {MOBILE_LABELS[item.id] ?? item.label}
              </span>
            </Link>
          );
        })}
        {onOpenMore && (
          <button
            type="button"
            onClick={onOpenMore}
            className="flex flex-col items-center justify-center min-h-[72px] gap-0.5"
            aria-label="More menu"
          >
            <span
              className="w-[48px] h-[28px] rounded-full grid place-items-center"
              style={{
                background: moreActive ? "var(--primary-soft)" : "transparent",
              }}
            >
              <MoreHorizontal
                size={22}
                color={moreActive ? "var(--primary)" : "var(--muted)"}
              />
            </span>
            <span
              className="text-[11px] font-bold"
              style={{
                color: moreActive ? "var(--primary)" : "var(--muted)",
              }}
            >
              More
            </span>
          </button>
        )}
      </div>
    </nav>
  );
}

export function AdminMobileNav(props: { onOpenMore?: () => void; moreActive?: boolean }) {
  return (<Suspense fallback={null}><AdminMobileNavInner {...props} /></Suspense>);
}
