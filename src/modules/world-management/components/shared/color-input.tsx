"use client";

import { useEffect, useRef, useState } from "react";
import { HexColorInput, HexColorPicker } from "react-colorful";

export function ColorInput({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (color: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const normalized = normalizeHex(value);

  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div className="space-y-1 text-sm" ref={wrapRef}>
      {label ? <span className="block font-semibold">{label}</span> : null}
      <div className="relative">
        <div className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2 py-1.5">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="h-9 w-11 shrink-0 cursor-pointer rounded-lg border border-[var(--line)]"
            style={{ backgroundColor: normalized }}
            aria-label={label ? `${label} color picker` : "Open color picker"}
            title="Pick color"
          />
          <HexColorInput
            color={normalized}
            onChange={onChange}
            prefixed
            className="w-full bg-transparent font-mono text-xs text-[var(--ink)] outline-none"
            aria-label={label ? `${label} hex value` : "Hex color value"}
          />
        </div>

        {open ? (
          <div className="absolute left-0 top-full z-50 mt-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3 shadow-[var(--shadow-card)]">
            <HexColorPicker color={normalized} onChange={onChange} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function normalizeHex(value: string | undefined | null): string {
  const v = (value ?? "").trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) {
    return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  }
  const m = v.match(/^#([0-9a-f]{6})/);
  return m ? `#${m[1]}` : "#4f46e5";
}
