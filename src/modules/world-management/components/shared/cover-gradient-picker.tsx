"use client";

import { useMemo } from "react";
import {
  composeCoverGradient,
  coverGradientToStyle,
  parseCoverGradient,
} from "@/modules/world-client/utils/cover-gradient";
import { ColorInput } from "./color-input";

export function CoverGradientPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const parsed = useMemo(() => parseCoverGradient(value), [value]);

  function updateStop(key: "from" | "via" | "to", color: string) {
    onChange(
      composeCoverGradient({
        ...parsed,
        [key]: { ...parsed[key], color },
      }),
    );
  }

  const preview = composeCoverGradient(parsed);
  const previewStyle = useMemo(() => coverGradientToStyle(parsed), [parsed]);

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <ColorInput
          label="From"
          value={parsed.from.color}
          onChange={(c) => updateStop("from", c)}
        />
        <ColorInput
          label="Via"
          value={parsed.via.color}
          onChange={(c) => updateStop("via", c)}
        />
        <ColorInput
          label="To"
          value={parsed.to.color}
          onChange={(c) => updateStop("to", c)}
        />
      </div>

      <div className="space-y-1">
        <span className="block text-xs font-semibold text-[var(--muted)]">
          Preview
        </span>
        <div
          className="h-20 rounded-xl border border-[var(--line)]"
          style={previewStyle}
          aria-label="Cover gradient preview"
        />
      </div>

      <p className="text-xs text-[var(--muted)]">
        <span className="font-semibold">Tailwind:</span>{" "}
        <code className="break-all rounded bg-[var(--bg)] px-1 py-0.5">
          {preview}
        </code>
      </p>
    </div>
  );
}
