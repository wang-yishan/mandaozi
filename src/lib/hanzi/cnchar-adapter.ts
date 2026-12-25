import type { HanziStrokeData } from "@mandaozi/shared/hanzi/stroke-steps";
import { alignPinyinToChars } from "./pinyin";
import { toZhuyin } from "./pinyin-to-zhuyin";
import type {
  HanziInfoProvider,
  HanziRenderer,
  HanziWriterHandle,
} from "./ports";
import type { HanziDrawOptions, HanziDrawTarget, HanziInfo } from "./types";

/**
 * Minimal runtime shape of the cnchar-all surface we use.
 *
 * Kept local (not exported) so cnchar types never leak into the public API and
 * so we don't depend on the nested `cnchar-types` package resolution.
 */
type CncharLike = {
  spell(input: string, ...args: string[]): string | string[] | string[][];
  stroke(input: string, ...args: string[]): number | string[] | Array<unknown>;
  radical(
    input: string | string[],
  ): Array<{ radical: string; struct: string; radicalCount: number }>;
  draw?: (
    text: string,
    options?: Record<string, unknown>,
  ) => CncharWriterLike | null;
};

type CncharWriterLike = {
  /** Only created by cnchar-draw in "animation" mode. */
  animation?: unknown;
  startAnimation(): boolean;
  pauseAnimation(): void;
  resumeAnimation(): void;
  drawNextStroke(onComplete?: () => void): boolean;
};

let cncharPromise: Promise<CncharLike> | null = null;
const DEFAULT_DRAW_RESOURCE_BASE = "https://unpkg.com/cnchar-data@latest/draw/";
let drawResourceBase = DEFAULT_DRAW_RESOURCE_BASE;

/** Override the base URL for character stroke data (e.g. self-hosted assets). */
export function setCncharDrawResourceBase(base: string): void {
  drawResourceBase = base.endsWith("/") ? base : `${base}/`;
}

/** Lazily load cnchar-all (browser-safe: no top-level import). */
async function loadCnchar(): Promise<CncharLike> {
  if (!cncharPromise) {
    cncharPromise = import("cnchar-all").then((mod) => {
      const resolved = (mod as { default?: unknown }).default ?? mod;
      return resolved as CncharLike;
    });
  }
  return cncharPromise;
}

/** Visible for tests to force a fresh import if needed. */
export function resetCncharAdapterForTests(): void {
  cncharPromise = null;
}

export type HanziScript = "simplified" | "traditional";

/** Convert a character/string between Simplified and Traditional using cnchar. */
export async function convertHanziScript(
  text: string,
  script: HanziScript,
): Promise<string> {
  const cnchar = (await loadCnchar()) as CncharLike & {
    convert?: {
      simpleToTrad(input: string): string;
      tradToSimple(input: string): string;
    };
  };
  const convert = cnchar.convert;
  if (!convert) return text;
  return script === "traditional"
    ? String(convert.simpleToTrad(text))
    : String(convert.tradToSimple(text));
}

function firstChar(input: string): string {
  // Use Array.from to handle surrogate pairs.
  const [char] = Array.from(input);
  return char ?? "";
}

function toStringValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    // cnchar may return string[] for single char or nested arrays for multi.
    const first = value[0];
    if (typeof first === "string") return first;
    if (Array.isArray(first) && typeof first[0] === "string") return first[0];
  }
  return "";
}

function normalizeSpellArray(value: unknown, expectedLength: number): string[] {
  if (Array.isArray(value)) {
    // Flat string[] (expected for "array" mode).
    if (value.every((item) => typeof item === "string")) {
      return value as string[];
    }
    // Nested arrays: take first element of each.
    if (value.every((item) => Array.isArray(item))) {
      return (value as unknown[][]).map((item) =>
        typeof item[0] === "string" ? (item[0] as string) : "",
      );
    }
  }

  if (typeof value === "string") {
    // Fallback: split by space when a single string is returned.
    const parts = value.trim().split(/\s+/).filter(Boolean);
    if (parts.length === expectedLength) return parts;
    if (expectedLength === 1) return [value];
  }

  return Array.from({ length: expectedLength }, () => "");
}

function toStrokeCount(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (Array.isArray(value) && typeof value[0] === "number") {
    return value[0] as number;
  }
  return 0;
}

function toStrokeOrder(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  // Single char: ["撇", "竖", ...]
  if (value.every((item) => typeof item === "string")) {
    return value as string[];
  }
  // Multi char: [["撇",...], ["横",...]] -> take first
  const first = value[0];
  if (Array.isArray(first) && first.every((item) => typeof item === "string")) {
    return first as string[];
  }
  return [];
}

function resolveTarget(target: HanziDrawTarget): HTMLElement {
  if (typeof target !== "string") return target;
  const el = document.querySelector<HTMLElement>(target);
  if (!el) {
    throw new Error(`Hanzi draw target not found: ${target}`);
  }
  return el;
}

function clearTarget(target: HanziDrawTarget): void {
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (el instanceof HTMLElement) {
    el.replaceChildren();
  }
}

/** cnchar-backed implementation of {@link HanziInfoProvider}. */
export class CncharHanziInfoProvider implements HanziInfoProvider {
  async getInfo(char: string): Promise<HanziInfo> {
    const cnchar = await loadCnchar();
    const c = firstChar(char);

    if (!c) {
      return {
        char: "",
        pinyin: "",
        zhuyin: "",
        strokeCount: 0,
        strokeOrder: [],
      };
    }

    const pinyin = toStringValue(cnchar.spell(c, "tone")).toLowerCase();
    const strokeCount = toStrokeCount(cnchar.stroke(c));
    const strokeOrder = toStrokeOrder(cnchar.stroke(c, "order", "name"));

    let radical: string | undefined;
    let structure: string | undefined;
    try {
      const radicals = cnchar.radical(c);
      const first = Array.isArray(radicals) ? radicals[0] : undefined;
      if (first && typeof first.radical === "string") {
        radical = first.radical;
        structure = typeof first.struct === "string" ? first.struct : undefined;
      }
    } catch {
      // Radical data can be incomplete for some characters; keep info usable.
    }

    return {
      char: c,
      pinyin,
      zhuyin: toZhuyin(pinyin),
      strokeCount,
      strokeOrder,
      radical,
      structure,
    };
  }

  async getInfos(chars: string): Promise<HanziInfo[]> {
    const list = Array.from(chars);
    // Resolve sequentially to avoid hammering the lazy loader/cache in weird ways;
    // the underlying work is synchronous once cnchar is loaded.
    const results: HanziInfo[] = [];
    for (const c of list) {
      results.push(await this.getInfo(c));
    }
    return results;
  }

  async spell(text: string): Promise<string[]> {
    const chars = Array.from(text);
    if (chars.length === 0) return [];

    const cnchar = await loadCnchar();
    const raw = cnchar.spell(text, "tone", "array");
    const rawList = normalizeSpellArray(raw, chars.length);
    return alignPinyinToChars(text, rawList);
  }

  async getStrokeData(char: string): Promise<HanziStrokeData> {
    const c = firstChar(char);
    if (!c) return { strokes: [] };

    const response = await fetch(
      `${drawResourceBase}${encodeURIComponent(c)}.json`,
    );
    if (!response.ok) {
      throw new Error(
        `Failed to load stroke data for "${c}" (${response.status}).`,
      );
    }

    const payload: unknown = await response.json();
    const strokes =
      typeof payload === "object" && payload !== null
        ? (payload as { strokes?: unknown }).strokes
        : undefined;
    if (!Array.isArray(strokes) || !strokes.every((s) => typeof s === "string")) {
      throw new Error(`Invalid stroke data for "${c}".`);
    }

    const radicalStrokes =
      typeof payload === "object" && payload !== null
        ? (payload as { radicalStrokes?: unknown }).radicalStrokes
        : undefined;

    return {
      strokes: strokes as string[],
      radicalStrokes: Array.isArray(radicalStrokes)
        ? radicalStrokes.filter((n): n is number => typeof n === "number")
        : undefined,
    };
  }
}

/** cnchar-draw-backed implementation of {@link HanziRenderer} (browser-only). */
export class CncharHanziRenderer implements HanziRenderer {
  async create(
    target: HanziDrawTarget,
    char: string,
    options: HanziDrawOptions = {},
  ): Promise<HanziWriterHandle> {
    const c = firstChar(char);
    if (!c) {
      throw new Error("A character is required to create a Hanzi writer.");
    }
    return this.createWriter(target, c, options);
  }

  async createText(
    target: HanziDrawTarget,
    text: string,
    options: HanziDrawOptions = {},
  ): Promise<HanziWriterHandle> {
    const normalized = Array.from(text).join("");
    if (!normalized) {
      throw new Error("A character is required to create a Hanzi writer.");
    }
    return this.createWriter(target, normalized, options);
  }

  private async createWriter(
    target: HanziDrawTarget,
    text: string,
    options: HanziDrawOptions,
  ): Promise<HanziWriterHandle> {
    if (typeof window === "undefined" || typeof document === "undefined") {
      throw new Error(
        "Hanzi rendering is only available in a browser environment.",
      );
    }

    const cnchar = await loadCnchar();
    if (typeof cnchar.draw !== "function") {
      throw new Error(
        "cnchar.draw is not available. Ensure cnchar-all is installed.",
      );
    }

    // Resolve target early so we fail fast on bad selectors.
    resolveTarget(target);

    const writer = cnchar.draw(text, {
      el: target,
      type: options.mode ?? "normal",
      clear: options.clear ?? true,
      style: options.style,
      line: options.line,
      animation: options.animation,
      test: options.test,
    });

    if (!writer) {
      throw new Error(`Failed to create a Hanzi writer for "${text}".`);
    }

    let destroyed = false;

    return {
      startAnimation() {
        if (!destroyed && writer.animation) writer.startAnimation();
      },
      pauseAnimation() {
        if (!destroyed && writer.animation) writer.pauseAnimation();
      },
      resumeAnimation() {
        if (!destroyed && writer.animation) writer.resumeAnimation();
      },
      nextStroke(onComplete?: () => void) {
        // cnchar-draw only creates its animation controller in "animation" mode;
        // stroke and test modes render static/quiz SVGs without it.
        if (!destroyed && writer.animation) writer.drawNextStroke(onComplete);
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        // cnchar-draw has no explicit dispose API; clearing the container
        // releases the rendered SVG/canvas nodes.
        clearTarget(target);
      },
    };
  }
}
