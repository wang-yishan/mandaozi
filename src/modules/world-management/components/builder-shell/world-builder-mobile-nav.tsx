"use client";

import { List, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useBottomNavVisibility } from "@/components/layout/use-bottom-nav-visibility";
import { WorldBuilderNav } from "./world-builder-nav";

function WorldBuilderMobileNavInner({ worldId }: { worldId: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dragY, setDragY] = useState(0);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const isBottomNavVisible = useBottomNavVisibility();
  const buttonBottom = isBottomNavVisible
    ? "calc(72px + var(--safe-area-inset-bottom, 0px) + 1rem)"
    : "calc(var(--safe-area-inset-bottom, 0px) + 1rem)";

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

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden fixed right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[var(--primary)] text-white shadow-lg transition-all duration-200 ease-out motion-reduce:transition-none hover:opacity-95 active:scale-95"
        style={{ bottom: buttonBottom }}
        aria-label="Open world builder sections"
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
          aria-label="World builder sections"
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
                <div className="font-black text-lg">World Builder</div>
                <div className="text-xs text-[var(--muted)]">
                  Pilih section untuk diedit
                </div>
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
              <WorldBuilderNav
                worldId={worldId}
                className="flex flex-col gap-1"
                onNavigate={close}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function WorldBuilderMobileNav(props: { worldId: string }) {
  return (
    <Suspense fallback={null}>
      <WorldBuilderMobileNavInner {...props} />
    </Suspense>
  );
}
