import { describe, expect, it } from "bun:test";

import { HanziService } from "./hanzi-service";
import type {
  HanziInfoProvider,
  HanziRenderer,
  HanziWriterHandle,
} from "./ports";
import type { HanziDrawOptions, HanziDrawTarget, HanziInfo } from "./types";

class FakeInfoProvider implements HanziInfoProvider {
  calls: string[] = [];
  spellCalls: string[] = [];

  async getInfo(char: string): Promise<HanziInfo> {
    this.calls.push(char);
    return {
      char,
      pinyin: char === "你" ? "nǐ" : "mock",
      zhuyin: char === "你" ? "ㄋㄧˇ" : "mock",
      strokeCount: char === "你" ? 7 : 1,
      strokeOrder:
        char === "你" ? ["撇", "竖", "撇", "点", "竖", "竖弯钩", "横"] : ["横"],
      radical: char === "你" ? "亻" : undefined,
      structure: char === "你" ? "左右结构" : undefined,
    };
  }

  async getInfos(chars: string): Promise<HanziInfo[]> {
    return Array.from(chars).map((char) => ({
      char,
      pinyin: "mock",
      zhuyin: "mock",
      strokeCount: 1,
      strokeOrder: ["横"],
    }));
  }

  async spell(text: string): Promise<string[]> {
    this.spellCalls.push(text);
    return Array.from(text).map((char) => {
      if (/\s|\p{P}/u.test(char)) return "";
      return "pīn";
    });
  }

  async getStrokeData(char: string) {
    return { strokes: char === "你" ? ["M0 0", "M1 1"] : ["M2 2"] };
  }
}

class FakeWriterHandle implements HanziWriterHandle {
  started = 0;
  paused = 0;
  resumed = 0;
  nextStrokes = 0;
  destroyed = 0;

  startAnimation(): void {
    this.started += 1;
  }
  pauseAnimation(): void {
    this.paused += 1;
  }
  resumeAnimation(): void {
    this.resumed += 1;
  }
  nextStroke(onComplete?: () => void): void {
    this.nextStrokes += 1;
    onComplete?.();
  }
  destroy(): void {
    this.destroyed += 1;
  }
}

class FakeRenderer implements HanziRenderer {
  calls: Array<{
    target: HanziDrawTarget;
    char: string;
    options?: HanziDrawOptions;
  }> = [];
  textCalls: Array<{
    target: HanziDrawTarget;
    text: string;
    options?: HanziDrawOptions;
  }> = [];
  handle = new FakeWriterHandle();

  async create(
    target: HanziDrawTarget,
    char: string,
    options?: HanziDrawOptions,
  ): Promise<HanziWriterHandle> {
    this.calls.push({ target, char, options });
    return this.handle;
  }

  async createText(
    target: HanziDrawTarget,
    text: string,
    options?: HanziDrawOptions,
  ): Promise<HanziWriterHandle> {
    this.textCalls.push({ target, text, options });
    return this.handle;
  }
}

describe("HanziService", () => {
  it("describes a character via the injected provider", async () => {
    const provider = new FakeInfoProvider();
    const service = new HanziService({
      infoProvider: provider,
      renderer: new FakeRenderer(),
    });

    const info = await service.describe("你");

    expect(info).toEqual({
      char: "你",
      pinyin: "nǐ",
      zhuyin: "ㄋㄧˇ",
      strokeCount: 7,
      strokeOrder: ["撇", "竖", "撇", "点", "竖", "竖弯钩", "横"],
      radical: "亻",
      structure: "左右结构",
    });
    expect(provider.calls).toEqual(["你"]);
  });

  it("caches character info (no repeated provider calls)", async () => {
    const provider = new FakeInfoProvider();
    const service = new HanziService({
      infoProvider: provider,
      renderer: new FakeRenderer(),
    });

    await service.describe("你");
    await service.describe("你");
    await service.describe("好");

    expect(provider.calls).toEqual(["你", "好"]);
  });

  it("describes many characters while reusing cache", async () => {
    const provider = new FakeInfoProvider();
    const service = new HanziService({
      infoProvider: provider,
      renderer: new FakeRenderer(),
    });

    await service.describe("你");
    const infos = await service.describeMany("你好");

    expect(infos.map((info) => info.char)).toEqual(["你", "好"]);
    expect(provider.calls).toEqual(["你", "好"]);
  });

  it("delegates rendering to the injected renderer and returns the handle", async () => {
    const renderer = new FakeRenderer();
    const service = new HanziService({
      infoProvider: new FakeInfoProvider(),
      renderer,
    });
    const target = { tagName: "DIV" } as unknown as HTMLElement;

    const handle = await service.write(target, "你", { mode: "animation" });

    expect(renderer.calls).toEqual([
      { target, char: "你", options: { mode: "animation" } },
    ]);
    handle.startAnimation();
    handle.nextStroke();
    handle.destroy();
    expect(renderer.handle.started).toBe(1);
    expect(renderer.handle.nextStrokes).toBe(1);
    expect(renderer.handle.destroyed).toBe(1);
  });

  it("uses only the first character when writing", async () => {
    const renderer = new FakeRenderer();
    const service = new HanziService({
      infoProvider: new FakeInfoProvider(),
      renderer,
    });

    await service.write({} as HTMLElement, "你好");

    expect(renderer.calls[0]?.char).toBe("你");
  });

  it("clearCache forces the provider to be called again", async () => {
    const provider = new FakeInfoProvider();
    const service = new HanziService({
      infoProvider: provider,
      renderer: new FakeRenderer(),
    });

    await service.describe("你");
    service.clearCache();
    await service.describe("你");

    expect(provider.calls).toEqual(["你", "你"]);
  });

  it("delegates spell() to the injected provider", async () => {
    const provider = new FakeInfoProvider();
    const service = new HanziService({
      infoProvider: provider,
      renderer: new FakeRenderer(),
    });

    const result = await service.spell("你好。");

    expect(provider.spellCalls).toEqual(["你好。"]);
    expect(result).toEqual(["pīn", "pīn", ""]);
  });

  it("writeText delegates full multi-character text to the renderer", async () => {
    const renderer = new FakeRenderer();
    const service = new HanziService({
      infoProvider: new FakeInfoProvider(),
      renderer,
    });
    const target = { tagName: "DIV" } as unknown as HTMLElement;

    const handle = await service.writeText(target, "你好", { mode: "stroke" });

    expect(renderer.textCalls).toEqual([
      { target, text: "你好", options: { mode: "stroke" } },
    ]);
    expect(renderer.calls).toEqual([]);
    handle.startAnimation();
    expect(renderer.handle.started).toBe(1);
  });

  it("writeText rejects empty input", async () => {
    const service = new HanziService({
      infoProvider: new FakeInfoProvider(),
      renderer: new FakeRenderer(),
    });

    await expect(service.writeText({} as HTMLElement, "")).rejects.toThrow(
      "A character is required to create a Hanzi writer.",
    );
  });

  it("strokeSteps builds cumulative SVGs from cached stroke data", async () => {
    const provider = new FakeInfoProvider();
    const service = new HanziService({
      infoProvider: provider,
      renderer: new FakeRenderer(),
    });

    const first = await service.strokeSteps("你", { length: 80, padding: 4 });
    const second = await service.strokeSteps("你好", { length: 80, padding: 4 });

    expect(first).toHaveLength(2);
    expect(first[0]?.paths.map((p) => p.d)).toEqual(["M0 0", "M1 1"]);
    expect(first[1]?.paths.map((p) => p.d)).toEqual(["M0 0", "M1 1"]);
    expect(second).toEqual(first);
    expect(await service.strokeSteps("")).toEqual([]);
  });
});
