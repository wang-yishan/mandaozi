import type {
  HanziInfoProvider,
  HanziRenderer,
  HanziWriterHandle,
} from "./ports";
import type { HanziDrawOptions, HanziDrawTarget, HanziInfo } from "./types";

export type HanziServiceDeps = {
  infoProvider: HanziInfoProvider;
  renderer: HanziRenderer;
};

/**
 * Application-facing facade for Hanzi data and writing.
 *
 * Depends only on ports (DIP). Caches character info to avoid repeated
 * lookups (performance). Rendering is delegated to the injected renderer.
 */
export class HanziService {
  private readonly infoProvider: HanziInfoProvider;
  private readonly renderer: HanziRenderer;
  private readonly infoCache = new Map<string, HanziInfo>();

  constructor(deps: HanziServiceDeps) {
    this.infoProvider = deps.infoProvider;
    this.renderer = deps.renderer;
  }

  /** Return descriptive data for a single character (cached). */
  async describe(char: string): Promise<HanziInfo> {
    const key = firstChar(char);
    const cached = this.infoCache.get(key);
    if (cached) return cached;

    const info = await this.infoProvider.getInfo(key);
    if (key) {
      this.infoCache.set(key, info);
    }
    return info;
  }

  /** Return descriptive data for each character in the input (cached). */
  async describeMany(chars: string): Promise<HanziInfo[]> {
    const list = Array.from(chars);
    return Promise.all(list.map((char) => this.describe(char)));
  }

  /**
   * Return pinyin for each character in the input, preserving order.
   * Punctuation/whitespace entries are empty strings.
   */
  async spell(text: string): Promise<string[]> {
    return this.infoProvider.spell(text);
  }

  /**
   * Render a character into a container and return a writer handle.
   * Must be called in a browser environment.
   */
  async write(
    target: HanziDrawTarget,
    char: string,
    options?: HanziDrawOptions,
  ): Promise<HanziWriterHandle> {
    return this.renderer.create(target, firstChar(char), options);
  }

  /**
   * Render one or more characters into a single container and return a writer
   * handle. Unlike `write()`, this keeps the full input (no first-char
   * truncation) so multi-character words can be practiced in one canvas.
   * Must be called in a browser environment.
   */
  async writeText(
    target: HanziDrawTarget,
    text: string,
    options?: HanziDrawOptions,
  ): Promise<HanziWriterHandle> {
    const normalized = Array.from(text).join("");
    if (!normalized) {
      throw new Error("A character is required to create a Hanzi writer.");
    }
    return this.renderer.createText(target, normalized, options);
  }

  /** Clear cached character info (useful for tests or memory control). */
  clearCache(): void {
    this.infoCache.clear();
  }
}

function firstChar(input: string): string {
  const [char] = Array.from(input);
  return char ?? "";
}
