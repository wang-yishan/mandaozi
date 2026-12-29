import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import {
  extractTokens,
  listThemeDirs,
  REQUIRED_TOKENS,
  readText,
  renderTemplate,
  validateIndexMarkers,
  validateStylesWiring,
  validateThemeCss,
  validateThemeDefinition,
} from "../../scripts/lib/theme-contract";
import { DEFAULT_THEME, THEMES } from "./index";

const THEMES_ROOT = path.resolve(import.meta.dir);
const STYLES_PATH = path.join(THEMES_ROOT, "styles.css");
const INDEX_PATH = path.join(THEMES_ROOT, "index.ts");
const TEMPLATE_DIR = path.join(THEMES_ROOT, "_template");

const ids = THEMES.map((t) => t.id);

describe("theme registry", () => {
  test("has unique ids and registered default", () => {
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain(DEFAULT_THEME);
  });

  test("theme metadata is valid", () => {
    for (const theme of THEMES) {
      expect(validateThemeDefinition(theme)).toEqual([]);
    }
  });

  test("index markers exist", () => {
    expect(validateIndexMarkers(readText(INDEX_PATH))).toEqual([]);
  });
});

describe("theme folders", () => {
  test("every registered theme has required files", () => {
    for (const id of ids) {
      const dir = path.join(THEMES_ROOT, id);
      for (const file of ["index.ts", "light.css", "dark.css", "README.md"]) {
        expect(fs.existsSync(path.join(dir, file))).toBe(true);
      }
    }
  });

  test("no unregistered theme folders", () => {
    const dirs = listThemeDirs(THEMES_ROOT);
    expect(dirs.sort()).toEqual([...ids].sort());
  });
});

describe("theme token contract", () => {
  for (const theme of THEMES) {
    for (const mode of ["light", "dark"] as const) {
      test(`${theme.id}/${mode}.css has required selector and tokens`, () => {
        const css = readText(path.join(THEMES_ROOT, theme.id, `${mode}.css`));
        const errors = validateThemeCss({
          id: theme.id,
          mode,
          css,
          source: `${theme.id}/${mode}.css`,
        });
        expect(errors).toEqual([]);
        // sanity: required token count matches contract
        const tokens = extractTokens(css);
        for (const token of REQUIRED_TOKENS) {
          expect(tokens.has(token)).toBe(true);
        }
      });
    }
  }
});

describe("styles wiring", () => {
  test("styles.css imports shared, all combos, and visual-system in order", () => {
    const errors = validateStylesWiring(readText(STYLES_PATH), ids);
    expect(errors).toEqual([]);
  });
});

describe("template", () => {
  test("template renders to a valid theme", () => {
    const vars = {
      THEME_ID: "sample-theme",
      THEME_CONST: "sampleTheme",
      THEME_LABEL: "Sample Theme",
      THEME_DESCRIPTION: "Sample generated theme.",
      SWATCH_LIGHT: "#112233",
      SWATCH_DARK: "#445566",
    };
    for (const mode of ["light", "dark"] as const) {
      const tpl = readText(path.join(TEMPLATE_DIR, `${mode}.css`));
      const css = renderTemplate(tpl, vars);
      expect(
        validateThemeCss({
          id: "sample-theme",
          mode,
          css,
          source: `template/${mode}.css`,
        }),
      ).toEqual([]);
    }

    const indexTpl = readText(path.join(TEMPLATE_DIR, "index.ts"));
    const renderedIndex = renderTemplate(indexTpl, vars);
    expect(renderedIndex).toContain('id: "sample-theme"');
    expect(renderedIndex).toContain('label: "Sample Theme"');
  });
});
