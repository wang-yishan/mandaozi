import type { HanziStrokeData } from "./stroke-steps";
import type { HanziDrawOptions, HanziDrawTarget, HanziInfo } from "./types";

/**
 * Handle to a rendered character instance.
 *
 * Returned by a {@link HanziRenderer}. Callers use it to control animation
 * and to clean up the underlying DOM/resources when done.
 */
export interface HanziWriterHandle {
  /** Start (or restart) continuous animation. No-op when not applicable. */
  startAnimation(): void;
  /** Pause an in-progress animation. */
  pauseAnimation(): void;
  /** Resume a paused animation. */
  resumeAnimation(): void;
  /**
   * Draw the next stroke in step-by-step mode.
   * @param onComplete Called when the stroke finishes drawing.
   */
  nextStroke(onComplete?: () => void): void;
  /** Release resources / detach the rendered output from its container. */
  destroy(): void;
}

/**
 * Read-side port: provides descriptive data for Chinese characters.
 *
 * Implementations may source data from cnchar, a dictionary, or a test fake.
 */
export interface HanziInfoProvider {
  /** Return info for a single character. */
  getInfo(char: string): Promise<HanziInfo>;
  /** Return info for a sequence of characters, preserving input order. */
  getInfos(chars: string): Promise<HanziInfo[]>;
  /**
   * Return pinyin for each character in the input, preserving order.
   * Punctuation/whitespace entries are empty strings.
   */
  spell(text: string): Promise<string[]>;
  /** Return stroke path data for a single character. */
  getStrokeData(char: string): Promise<HanziStrokeData>;
}

/**
 * Render-side port: draws a character into a container and returns a handle.
 *
 * Implementations are expected to be browser-only; callers must invoke this
 * from a client context.
 */
export interface HanziRenderer {
  /** Render a single character (first char of input) into a container. */
  create(
    target: HanziDrawTarget,
    char: string,
    options?: HanziDrawOptions,
  ): Promise<HanziWriterHandle>;

  /**
   * Render one or more characters into a single container as one writer.
   * The handle controls the whole sequence (all characters) together.
   */
  createText(
    target: HanziDrawTarget,
    text: string,
    options?: HanziDrawOptions,
  ): Promise<HanziWriterHandle>;
}
