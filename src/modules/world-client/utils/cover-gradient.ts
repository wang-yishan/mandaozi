export type GradientStop = {
  color: string;
  opacity: string; // e.g. "/20" or ""
};

export type CoverGradientValue = {
  from: GradientStop;
  via: GradientStop;
  to: GradientStop;
};

export const DEFAULT_COVER_GRADIENT: CoverGradientValue = {
  from: { color: "#4f46e5", opacity: "/20" },
  via: { color: "#818cf8", opacity: "/10" },
  to: { color: "#f5f7fb", opacity: "" },
};

export const DEFAULT_COVER_GRADIENT_STRING =
  "from-[#4f46e5]/20 via-[#818cf8]/10 to-[#f5f7fb]";

const STOP_RE = /(from|via|to)-\[(#[0-9a-fA-F]{3,8})\](\/\d{1,3})?/g;

function normalizeHex(hex: string): string {
  const h = hex.toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(h)) return h;
  if (/^#[0-9a-f]{3}$/.test(h)) {
    return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }
  const m = h.match(/^#([0-9a-f]{6})/);
  return m ? `#${m[1]}` : "#4f46e5";
}

function hexToRgba(hex: string, opacitySuffix: string): string {
  const h = normalizeHex(hex);
  const r = parseInt(h.slice(1, 3), 16);
  const g = parseInt(h.slice(3, 5), 16);
  const b = parseInt(h.slice(5, 7), 16);
  if (!opacitySuffix) return `rgb(${r}, ${g}, ${b})`;
  const pct = Number(opacitySuffix.replace("/", ""));
  const alpha = Number.isFinite(pct)
    ? Math.max(0, Math.min(100, pct)) / 100
    : 1;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function parseCoverGradient(
  value: string | undefined | null,
): CoverGradientValue {
  const parsed: Partial<Record<"from" | "via" | "to", GradientStop>> = {};
  if (value) {
    for (const match of value.matchAll(STOP_RE)) {
      const key = match[1] as "from" | "via" | "to";
      parsed[key] = {
        color: normalizeHex(match[2]),
        opacity: match[3] ?? "",
      };
    }
  }

  return {
    from: parsed.from ?? { ...DEFAULT_COVER_GRADIENT.from },
    via: parsed.via ?? { ...DEFAULT_COVER_GRADIENT.via },
    to: parsed.to ?? { ...DEFAULT_COVER_GRADIENT.to },
  };
}

export function composeCoverGradient(value: CoverGradientValue): string {
  const stop = (key: "from" | "via" | "to", s: GradientStop) =>
    `${key}-[${s.color}]${s.opacity}`;
  return `${stop("from", value.from)} ${stop("via", value.via)} ${stop("to", value.to)}`;
}

export function coverGradientToStyle(
  value: string | CoverGradientValue | undefined | null,
): { backgroundImage: string } {
  const parsed =
    typeof value === "string" || value == null
      ? parseCoverGradient(value)
      : value;
  const from = hexToRgba(parsed.from.color, parsed.from.opacity);
  const via = hexToRgba(parsed.via.color, parsed.via.opacity);
  const to = hexToRgba(parsed.to.color, parsed.to.opacity);
  return {
    backgroundImage: `linear-gradient(to bottom right, ${from}, ${via}, ${to})`,
  };
}
