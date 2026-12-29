import fs from "node:fs";
import path from "node:path";

export const THEME_ID_RE = /^[a-z][a-z0-9-]{1,23}$/;

export const RESERVED_THEME_IDS = new Set([
  "light",
  "dark",
  "system",
  "theme",
  "mode",
  "tokens",
  "template",
  "shared",
  "visual-system",
  "_template",
  "index",
  "styles",
  "default",
]);

export const REQUIRED_TOKENS = [
  "--accent",
  "--accent-foreground",
  "--accent-soft",
  "--bar",
  "--bg",
  "--bg2",
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
  "--chart-5",
  "--chart-track",
  "--danger",
  "--danger-bg",
  "--destructive",
  "--focus-ring",
  "--font-body",
  "--font-display",
  "--gold",
  "--gold-ink",
  "--gold-on",
  "--header",
  "--ink",
  "--input",
  "--input-border",
  "--line",
  "--muted",
  "--nav",
  "--primary",
  "--primary-foreground",
  "--primary-soft",
  "--primary-strong",
  "--radius-card",
  "--red",
  "--red-dark",
  "--scene-blossom",
  "--scene-blossom-deep",
  "--scene-branch",
  "--scene-building",
  "--scene-bush",
  "--scene-cloud",
  "--scene-cloud-shadow",
  "--scene-cloud-stroke",
  "--scene-front-dark",
  "--scene-front-hill",
  "--scene-hill-far",
  "--scene-hill-mid",
  "--scene-hill-near",
  "--scene-mtn-far",
  "--scene-mtn-front",
  "--scene-mtn-mid",
  "--scene-mtn-near",
  "--scene-orb",
  "--scene-pagoda-dark",
  "--scene-pagoda-roof",
  "--scene-pagoda-wood",
  "--scene-roof",
  "--scene-sky-1",
  "--scene-sky-2",
  "--scene-sky-3",
  "--scene-sun",
  "--scene-sun-glow",
  "--scene-tree-leaf",
  "--scene-tree-trunk",
  "--scene-water-a",
  "--scene-water-b",
  "--scene-water-c",
  "--scene-water-line",
  "--scene-window",
  "--secondary",
  "--secondary-foreground",
  "--shadow",
  "--shadow-card",
  "--shadow-sm",
  "--shadow-tint",
  "--sidebar",
  "--sidebar-accent",
  "--sidebar-accent-foreground",
  "--sidebar-primary",
  "--sidebar-primary-foreground",
  "--store-bg",
  "--success",
  "--success-bg",
  "--surface",
  "--surface-elevated",
  "--surface2",
  "--teal",
  "--vermillion",
  "--warning",
  "--warning-bg",
] as const;

export const STYLE_IMPORT_START = "/* @theme-imports:start */";
export const STYLE_IMPORT_END = "/* @theme-imports:end */";
export const INDEX_IMPORT_START = "/* @theme-imports:start */";
export const INDEX_IMPORT_END = "/* @theme-imports:end */";
export const INDEX_REGISTRY_START = "/* @theme-registry:start */";
export const INDEX_REGISTRY_END = "/* @theme-registry:end */";

export type ThemeModeName = "light" | "dark";

export function validateThemeId(
  id: string,
  existingIds: readonly string[] = [],
): string[] {
  const errors: string[] = [];
  if (!THEME_ID_RE.test(id)) {
    errors.push(
      `Invalid theme id "${id}". Use lowercase slug: ^[a-z][a-z0-9-]{1,23}$`,
    );
  }
  if (RESERVED_THEME_IDS.has(id)) {
    errors.push(`Theme id "${id}" is reserved.`);
  }
  if (existingIds.includes(id)) {
    errors.push(`Theme id "${id}" already exists.`);
  }
  return errors;
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractTokens(css: string): Set<string> {
  return new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
}

export function expectedSelector(id: string, mode: ThemeModeName): string {
  return `[data-theme="${id}"][data-mode="${mode}"]`;
}

export function validateThemeCss(args: {
  id: string;
  mode: ThemeModeName;
  css: string;
  source?: string;
}): string[] {
  const { id, mode, css } = args;
  const label = args.source ?? `${id}/${mode}.css`;
  const errors: string[] = [];
  const selector = expectedSelector(id, mode);
  if (!css.includes(selector)) {
    errors.push(`${label}: missing selector ${selector}`);
  }
  const selectorRe = /\[data-theme="([^"]+)"\]\[data-mode="([^"]+)"\]/g;
  for (const match of css.matchAll(selectorRe)) {
    const [, foundId, foundMode] = match;
    if (foundId !== id || foundMode !== mode) {
      errors.push(
        `${label}: unexpected selector [data-theme="${foundId}"][data-mode="${foundMode}"]`,
      );
    }
  }
  if (!new RegExp(`color-scheme\\s*:\\s*${mode}\\s*;`).test(css)) {
    errors.push(`${label}: missing color-scheme: ${mode};`);
  }
  const tokens = extractTokens(css);
  for (const token of REQUIRED_TOKENS) {
    if (!tokens.has(token)) {
      errors.push(`${label}: missing token ${token}`);
    }
  }
  return errors;
}

export function renderTemplate(
  template: string,
  vars: Record<string, string>,
): string {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`__${key}__`, value);
  }
  const leftover = out.match(/__[A-Z0-9_]+__/g);
  if (leftover) {
    throw new Error(`Unresolved template placeholders: ${leftover.join(", ")}`);
  }
  return out;
}

export function validateThemeDefinition(def: unknown): string[] {
  const errors: string[] = [];
  if (!def || typeof def !== "object") return ["definition must be an object"];
  const d = def as Record<string, unknown>;
  if (typeof d.id !== "string") errors.push("id must be a string");
  if (typeof d.label !== "string" || !d.label.trim())
    errors.push("label must be a non-empty string");
  if (typeof d.description !== "string" || !d.description.trim())
    errors.push("description must be a non-empty string");
  const swatch = d.swatch as Record<string, unknown> | undefined;
  if (!swatch || typeof swatch !== "object") {
    errors.push("swatch must be an object");
  } else {
    for (const mode of ["light", "dark"] as const) {
      const v = swatch[mode];
      if (typeof v !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(v)) {
        errors.push(`swatch.${mode} must be #RRGGBB`);
      }
    }
  }
  return errors;
}

export function listThemeDirs(themesRoot: string): string[] {
  if (!fs.existsSync(themesRoot)) return [];
  return fs
    .readdirSync(themesRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => !["_template", "tokens"].includes(name))
    .sort();
}

export function validateStylesWiring(
  stylesSource: string,
  themeIds: readonly string[],
): string[] {
  const errors: string[] = [];
  if (!stylesSource.includes('@import "./tokens/shared.css";')) {
    errors.push("styles.css: missing shared.css import");
  }
  if (!stylesSource.includes('@import "./visual-system.css";')) {
    errors.push("styles.css: missing visual-system.css import");
  }
  if (
    !stylesSource.includes(STYLE_IMPORT_START) ||
    !stylesSource.includes(STYLE_IMPORT_END)
  ) {
    errors.push("styles.css: missing theme import markers");
  }
  for (const id of themeIds) {
    for (const mode of ["light", "dark"] as const) {
      const imp = `@import "./${id}/${mode}.css";`;
      if (!stylesSource.includes(imp)) {
        errors.push(`styles.css: missing import ${imp}`);
      }
    }
  }
  // check no extra theme combo imports
  const comboImports = [
    ...stylesSource.matchAll(/@import\s+"\.\/([^/]+)\/(light|dark)\.css";/g),
  ].map((m) => m[1]);
  for (const found of comboImports) {
    if (!themeIds.includes(found)) {
      errors.push(
        `styles.css: import for unknown/unregistered theme "${found}"`,
      );
    }
  }
  // ordering: shared before combos before visual-system
  const sharedIdx = stylesSource.indexOf('@import "./tokens/shared.css";');
  const visualIdx = stylesSource.indexOf('@import "./visual-system.css";');
  if (sharedIdx >= 0 && visualIdx >= 0) {
    for (const id of themeIds) {
      for (const mode of ["light", "dark"] as const) {
        const idx = stylesSource.indexOf(`@import "./${id}/${mode}.css";`);
        if (idx >= 0 && (idx < sharedIdx || idx > visualIdx)) {
          errors.push(
            `styles.css: import ${id}/${mode}.css must be between shared.css and visual-system.css`,
          );
        }
      }
    }
  }
  return errors;
}

export function validateIndexMarkers(indexSource: string): string[] {
  const errors: string[] = [];
  for (const marker of [
    INDEX_IMPORT_START,
    INDEX_IMPORT_END,
    INDEX_REGISTRY_START,
    INDEX_REGISTRY_END,
  ]) {
    if (!indexSource.includes(marker))
      errors.push(`index.ts: missing marker ${marker}`);
  }
  return errors;
}

export function getThemeDir(themesRoot: string, id: string): string {
  return path.join(themesRoot, id);
}

export function readText(filePath: string): string {
  return fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
}
