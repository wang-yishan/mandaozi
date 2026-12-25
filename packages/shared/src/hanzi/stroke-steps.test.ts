import { describe, expect, it } from "bun:test";

import {
  buildStrokeStepModels,
  buildStrokeStepSvgs,
} from "./stroke-steps";

const DATA = {
  strokes: ["M0 0 L10 10", "M10 0 L0 10", "M5 0 L5 10"],
  radicalStrokes: [0],
};

describe("buildStrokeStepModels", () => {
  it("returns one cumulative model per stroke in order", () => {
    const models = buildStrokeStepModels(DATA);
    expect(models).toHaveLength(3);
    expect(models.map((m) => m.paths.length)).toEqual([3, 3, 3]);
  });

  it("shows only completed strokes as solid and upcoming strokes as outlines", () => {
    const models = buildStrokeStepModels(DATA, {
      strokeColor: "#111111",
      currentColor: "#ff0000",
      outlineColor: "#cccccc",
      radicalColor: "#00ff00",
      showGrid: false,
    });

    expect(models[0]?.paths).toEqual([
      { d: "M0 0 L10 10", fill: "#ff0000" }, // current stroke
      { d: "M10 0 L0 10", fill: "#cccccc" },
      { d: "M5 0 L5 10", fill: "#cccccc" },
    ]);
    expect(models[1]?.paths).toEqual([
      { d: "M0 0 L10 10", fill: "#00ff00" }, // completed radical stroke
      { d: "M10 0 L0 10", fill: "#ff0000" },
      { d: "M5 0 L5 10", fill: "#cccccc" },
    ]);
    expect(models[2]?.paths).toEqual([
      { d: "M0 0 L10 10", fill: "#00ff00" },
      { d: "M10 0 L0 10", fill: "#111111" },
      { d: "M5 0 L5 10", fill: "#ff0000" },
    ]);
    expect(models[0]?.gridLines).toEqual([]);
  });

  it("returns an empty array when there are no strokes", () => {
    expect(buildStrokeStepModels({ strokes: [] })).toEqual([]);
  });
});

describe("buildStrokeStepSvgs", () => {
  it("serializes models into standalone SVG markup and escapes attributes", () => {
    const svgs = buildStrokeStepSvgs(
      { strokes: ['M0 0" onload="alert(1)'] },
      { showGrid: false },
    );
    expect(svgs).toHaveLength(1);
    expect(svgs[0]).toContain("<svg ");
    expect(svgs[0]).toContain("&quot;");
    expect(svgs[0]).not.toContain('onload="alert');
  });
});
