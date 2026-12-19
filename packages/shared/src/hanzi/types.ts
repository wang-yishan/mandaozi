/**
 * Domain types for the Hanzi writing library.
 *
 * This module intentionally has no dependency on cnchar, React, or Next.js so
 * it can be reused by any client (web, mobile, tests).
 */

/** A single Chinese character's descriptive data. */
export type HanziInfo = {
  /** The (first) character this info describes. */
  char: string;
  /** Pinyin with tone marks (e.g. "nǐ"). Empty when unavailable. */
  pinyin: string;
  /** Zhuyin/Bopomofo derived from pinyin (e.g. "ㄋㄧˇ"). Empty when unavailable. */
  zhuyin: string;
  /** Total stroke count. 0 when unavailable. */
  strokeCount: number;
  /** Ordered stroke names (e.g. ["撇", "竖弯钩"]). Empty when unavailable. */
  strokeOrder: string[];
  /** Radical character (e.g. "亻"), when known. */
  radical?: string;
  /** Radical structure (e.g. "左右结构"), when known. */
  structure?: string;
};

/** Supported drawing/practice modes provided by the renderer. */
export type HanziDrawMode = "normal" | "animation" | "stroke" | "test";

/** Visual style options for the drawing canvas. */
export type HanziDrawStyle = {
  backgroundColor?: string;
  showOutline?: boolean;
  showCharacter?: boolean;
  currentColor?: string;
  length?: number;
  padding?: number;
  outlineColor?: string;
  strokeColor?: string;
  radicalColor?: string | null;
  strokeFadeDuration?: number;
};

/** Background grid/line options. */
export type HanziDrawLine = {
  lineStraight?: boolean;
  lineCross?: boolean;
  lineWidth?: number;
  lineColor?: string;
  lineDash?: boolean;
  border?: boolean;
  borderWidth?: number;
  borderColor?: string;
  borderDash?: boolean;
};

/** Animation behavior options. */
export type HanziDrawAnimation = {
  strokeAnimationSpeed?: number;
  delayBetweenStrokes?: number;
  delayBetweenLoops?: number;
  autoAnimate?: boolean;
  animateComplete?: (end?: boolean) => void;
  stepByStep?: boolean;
  loopAnimate?: boolean;
  showCharacter?: boolean;
};

/** Status reported by quiz/test mode. */
export type HanziTestStatus = "mistake" | "correct" | "complete";

/** Payload emitted during quiz/test mode. */
export type HanziTestStatusEvent = {
  index: number;
  status: HanziTestStatus;
  data: {
    character: string;
    totalMistakes: number;
    strokeNum?: number;
    mistakesOnStroke?: number;
    strokesRemaining?: number;
  };
};

/** Quiz/test mode options. */
export type HanziDrawTest = {
  strokeHighlightSpeed?: number;
  highlightColor?: string;
  drawingColor?: string;
  drawingWidth?: number;
  showHintAfterMisses?: number;
  highlightOnComplete?: boolean;
  highlightCompleteColor?: number | null;
  onTestStatus?: ((event: HanziTestStatusEvent) => void) | null;
};

/**
 * Options for rendering a character. This is a domain-shaped subset of the
 * underlying engine options; presets provide sensible defaults.
 */
export type HanziDrawOptions = {
  mode?: HanziDrawMode;
  /** Clear the container before drawing. Defaults to true in the adapter. */
  clear?: boolean;
  style?: HanziDrawStyle;
  line?: HanziDrawLine;
  animation?: HanziDrawAnimation;
  test?: HanziDrawTest;
};

/** A container that can host a rendered character. */
export type HanziDrawTarget = string | HTMLElement;
