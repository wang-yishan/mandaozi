"use client";

import { List, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getSidebarParent } from "@/components/layout/sidebar-nav";

export function PageSubnav() {
  const pathname = usePathname();
  const parent = getSidebarParent(pathname);
  const [open, setOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);

  const close = useCallback(() => {
    setOpen(false);
    setDragY(0);
    draggingRef.current = false;
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  useEffect(() => {
    if (pathname) close();
  }, [pathname, close]);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    draggingRef.current = true;
    startYRef.current = t.clientY;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!draggingRef.current) return;
    const t = e.touches[0];
    if (!t) return;
    const delta = Math.max(0, t.clientY - startYRef.current);
    setDragY(delta);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragY((current) => {
      if (current > 80) {
        close();
        return 0;
      }
      return 0;
    });
  }, [close]);

  if (!parent) return null;

  return (
    <>
      <div className="hidden gap-2 overflow-x-auto no-scrollbar pb-1 lg:flex">
        {parent.children.map((child) => {
          const active = pathname === child.href;
          return (
            <Link
              key={child.id}
              href={child.href}
              className={`inline-flex items-center min-h-[36px] px-4 rounded-full text-sm font-bold whitespace-nowrap border transition ${
                active
                  ? "bg-[var(--primary-soft)] text-[var(--primary)] border-[color:color-mix(in_srgb,var(--primary)_25%,var(--line))]"
                  : "bg-[var(--surface)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--ink)]"
              }`}
            >
              {child.label}
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden fixed right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[var(--primary)] text-white shadow-lg transition hover:opacity-95 active:scale-95"
        style={{
          bottom: "calc(72px + var(--safe-area-inset-bottom, 0px) + 1rem)",
        }}
        aria-label={`Open ${parent.label} sections`}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <List size={24} />
      </button>

      {open && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop closes on click; Escape handled globally
        <div
          className="fixed inset-0 z-[50] flex items-end justify-center bg-black/35 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`${parent.label} sections`}
          onClick={close}
        >
          {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: stops backdrop click propagation */}
          <div
            className="w-full max-h-[80dvh] bg-[var(--surface)] rounded-t-3xl border-t border-x border-[var(--line)] flex flex-col overflow-hidden"
            style={{
              paddingBottom: "var(--safe-area-inset-bottom, 0px)",
              transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
              transition: draggingRef.current
                ? "none"
                : "transform 180ms ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex w-full justify-center pt-3 pb-1 shrink-0 touch-none"
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
              onTouchCancel={onTouchEnd}
              aria-hidden
            >
              <div className="h-1.5 w-12 rounded-full bg-[var(--line)]" />
            </div>

            <div className="flex items-center justify-between px-4 pb-3 border-b border-[var(--line)] shrink-0">
              <div>
                <div className="font-black text-lg">{parent.label}</div>
                <div className="text-xs text-[var(--muted)]">Pilih section</div>
              </div>
              <button
                type="button"
                onClick={close}
                className="w-11 h-11 grid place-items-center rounded-full bg-[var(--bg)] text-[var(--ink)]"
                aria-label="Close sections menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-3">
              <nav
                className="flex flex-col gap-1"
                aria-label={`${parent.label} sections`}
              >
                {parent.children.map((child) => {
                  const active = pathname === child.href;
                  return (
                    <Link
                      key={child.id}
                      href={child.href}
                      onClick={close}
                      className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                        active
                          ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                          : "text-[var(--muted)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {child.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
