"use client";

import { useEffect, useRef } from "react";

const DEFAULT_ITEMS = [
  "欢迎来到MANDAOZI",
  "WELCOME TO MANDAOZI",
  "BELAJAR MANDARIN",
  "加油 JIĀYÓU",
  "HSK 1-2",
  "DAFTAR GRATIS",
  "听说读写",
  "Ayo Belajar Mandarin",
];

export function Marquee({ items = DEFAULT_ITEMS }: { items?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const list = [...items, ...items];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let x = 0;
    const step = () => {
      x += 0.7;
      const half = el.scrollWidth / 2;
      if (half > 0 && x >= half) x = 0;
      el.scrollLeft = x;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={ref}
      className="overflow-x-auto bg-[var(--red)] py-3 text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-hidden="true"
    >
      <div className="flex w-max gap-8 whitespace-nowrap px-4 font-semibold tracking-wide">
        {list.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static duplicated decorative list
          <span key={`${item}-${i}`} className="flex items-center gap-8">
            <span>{item}</span>
            <span className="text-[var(--scene-window)]">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
