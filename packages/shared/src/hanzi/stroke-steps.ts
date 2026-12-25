/**
 * Platform-independent stroke-step geometry.
 *
 * Stroke path data uses the hanzi-writer coordinate space (1024x1024, y up),
 * the same format served by cnchar-data and hanzi-writer-data. Producing plain
 * data here keeps the math reusable by web, React Native, and tests without any
 * DOM or framework dependency.
 */

export type HanziStrokeData = {
  /** Ordered SVG path data for each stroke of one character. */
  readonly strokes: readonly string[];
  /** Indices of strokes that belong to the character's radical. */
  readonly radicalStrokes?: readonly number[];
};

export type HanziStrokeStepOptions = {
  /** Width and height of each step image in pixels. Defaults to 96. */
  length?: number;
  /** Inner padding in pixels. Defaults to 6. */
  padding?: number;
  strokeColor?: string;
  currentColor?: string;
  outlineColor?: string;
  radicalColor?: string;
  showOutline?: boolean;
  showGrid?: boolean;
};

export type HanziStrokeStepLine = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type HanziStrokeStepPath = {
  d: string;
  fill: string;
};

export type HanziStrokeStepModel = {
  length: number;
  /** SVG transform mapping hanzi-writer coordinates into the image box. */
  transform: string;
  gridLines: readonly HanziStrokeStepLine[];
  /** Cumulative stroke paths for this step, in drawing order. */
  paths: readonly HanziStrokeStepPath[];
};

const BOUNDS = { x: 0, y: -124, width: 1024, height: 1024 } as const;
const GRID_COLOR = "#e5e7eb";

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Build one cumulative stroke model per stroke: step 1 shows the first stroke,
 * step N shows all strokes, with the current stroke highlighted and remaining
 * strokes shown as faint outlines.
 */
export function buildStrokeStepModels(
  data: HanziStrokeData,
  options: HanziStrokeStepOptions = {},
): HanziStrokeStepModel[] {
  const strokes = data.strokes;
  if (strokes.length === 0) return [];

  const length = options.length ?? 96;
  const padding = options.padding ?? 6;
  const strokeColor = options.strokeColor ?? "#1f2937";
  const currentColor = options.currentColor ?? strokeColor;
  const outlineColor = options.outlineColor ?? "#d1d5db";
  const radicalColor = options.radicalColor ?? "#0f766e";
  const showOutline = options.showOutline ?? true;
  const showGrid = options.showGrid ?? true;
  const radicalStrokes = new Set(data.radicalStrokes ?? []);

  const available = Math.max(0, length - 2 * padding);
  const scale = Math.min(available / BOUNDS.width, available / BOUNDS.height);
  const xOffset =
    -BOUNDS.x * scale + padding + (available - scale * BOUNDS.width) / 2;
  const yOffset =
    -BOUNDS.y * scale + padding + (available - scale * BOUNDS.height) / 2;
  const transform = `translate(${round(xOffset)} ${round(length - yOffset)}) scale(${round(scale)} ${round(-scale)})`;

  const mid = round(length / 2);
  const gridLines: HanziStrokeStepLine[] = showGrid
    ? [
        { x1: mid, y1: 0, x2: mid, y2: length },
        { x1: 0, y1: mid, x2: length, y2: mid },
        { x1: 0, y1: 0, x2: length, y2: length },
        { x1: length, y1: 0, x2: 0, y2: length },
      ]
    : [];

  return strokes.map((_, stepIndex) => {
    const paths: HanziStrokeStepPath[] = [];
    for (let i = 0; i < strokes.length; i += 1) {
      const path = strokes[i];
      if (!path) continue;
      if (i <= stepIndex) {
        const fill =
          i === stepIndex
            ? currentColor
            : radicalStrokes.has(i)
              ? radicalColor
              : strokeColor;
        paths.push({ d: path, fill });
      } else if (showOutline) {
        paths.push({ d: path, fill: outlineColor });
      }
    }

    return { length, transform, gridLines, paths };
  });
}

function escapeAttr(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

/** Serialize stroke models into standalone SVG markup (e.g. for non-React clients). */
export function buildStrokeStepSvgs(
  data: HanziStrokeData,
  options?: HanziStrokeStepOptions,
): string[] {
  return buildStrokeStepModels(data, options).map((model) => {
    const grid = model.gridLines
      .map(
        (line) =>
          `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="${GRID_COLOR}" stroke-width="1" stroke-dasharray="4 4"/>`,
      )
      .join("");
    const paths = model.paths
      .map(
        (path) =>
          `<path d="${escapeAttr(path.d)}" fill="${escapeAttr(path.fill)}"/>`,
      )
      .join("");
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${model.length} ${model.length}" width="${model.length}" height="${model.length}" aria-hidden="true" focusable="false" style="border:1px solid #d1d5db">` +
      grid +
      `<g transform="${model.transform}">${paths}</g>` +
      `</svg>`
    );
  });
}
