"use client";

import { List, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { getSidebarParent } from "@/components/layout/sidebar-nav";

function PageSubnavInner() {
  const pathname = usePathname();
  const parent = getSidebarParent(pathname);
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (pathname) close();
  }, [pathname, close]);

  if (!parent) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop closes on click; Escape handled globally
          <motion.div
            className="fixed inset-0 z-[50]"
            aria-hidden
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <div className="fixed right-4 z-[60] flex flex-col-reverse items-end gap-3 bottom-[calc(72px+var(--safe-area-inset-bottom,0px)+1rem)] lg:bottom-6">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="grid h-12 w-12 place-items-center rounded-full bg-[var(--primary)] text-white shadow-lg transition hover:opacity-95 active:scale-95"
          aria-label={`${open ? "Close" : "Open"} ${parent.label} sections`}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <List size={20} />}
        </button>

        <AnimatePresence>
          {open && (
            <motion.nav
              className="flex flex-col-reverse items-stretch gap-3 max-w-[calc(100vw-2rem)]"
              aria-label={`${parent.label} sections`}
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                hidden: {},
                visible: {
                  transition: { staggerChildren: 0.05, delayChildren: 0.02 },
                },
              }}
            >
              {parent.children.map((child) => {
                const active = pathname === child.href;
                return (
                  <motion.div
                    key={child.id}
                    variants={{
                      hidden: { opacity: 0, y: 16, scale: 0.9 },
                      visible: { opacity: 1, y: 0, scale: 1 },
                    }}
                    exit={{ opacity: 0, y: 16, scale: 0.9 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <Link
                      href={child.href}
                      onClick={close}
                      className={`flex w-full items-center gap-3 rounded-full border shadow-md pl-1.5 pr-4 py-1.5 transition hover:scale-[1.02] active:scale-[0.98] ${
                        active
                          ? "bg-[var(--primary-soft)] text-[var(--primary)] border-[color:color-mix(in_srgb,var(--primary)_25%,var(--line))]"
                          : "bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:bg-[var(--bg)]"
                      }`}
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold ${
                          active
                            ? "bg-[var(--primary)] text-white"
                            : "bg-[var(--bg)] text-[var(--muted)]"
                        }`}
                      >
                        {child.label
                          .split(/\s+/)
                          .map((w) => w[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <span className="text-sm font-semibold whitespace-nowrap">
                        {child.label}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

export function PageSubnav() {
  return (
    <Suspense fallback={null}>
      <PageSubnavInner />
    </Suspense>
  );
}
