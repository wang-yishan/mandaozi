import fs from "node:fs";
import path from "node:path";
import {
  getThemeDir,
  INDEX_IMPORT_END,
  INDEX_REGISTRY_END,
  listThemeDirs,
  readText,
  renderTemplate,
  STYLE_IMPORT_END,
  validateIndexMarkers,
  validateStylesWiring,
  validateThemeCss,
  validateThemeDefinition,
  validateThemeId,
} from "./lib/theme-contract";

type Args = { id: string; label: string; dryRun: boolean };

function parseArgs(argv: string[]): Args {
  const args = argv.slice(2);
  let id = "";
  let label = "";
  let dryRun = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--label") {
      label = args[++i] ?? "";
    } else if (arg.startsWith("--label=")) {
      label = arg.slice("--label=".length);
    } else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    } else if (!id) {
      id = arg.trim();
    } else {
      throw new Error(`Unexpected argument: ${arg}`);
    }
  }
  if (!id) {
    printHelp();
    throw new Error("Missing theme id.");
  }
  if (!label) label = toLabel(id);
  return { id, label, dryRun };
}

function printHelp(): void {
  console.log(`Usage: bun scripts/create-theme.ts <id> [--label "Name"] [--dry-run]

Creates src/themes/<id>/ from _template, registers it in styles.css and index.ts,
then validates the theme contract.

Rules:
  - id: lowercase slug ^[a-z][a-z0-9-]{1,23}$
  - no overwrite, no reserved ids
  - translation keys are optional (fallback = label)`);
}

function toLabel(id: string): string {
  return id
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toConstName(id: string): string {
  const parts = id.split("-").filter(Boolean);
  return parts
    .map((p, i) => (i === 0 ? p : p.charAt(0).toUpperCase() + p.slice(1)))
    .join("");
}

function ensureInside(parent: string, child: string): void {
  const rel = path.relative(parent, child);
  if (rel.startsWith("..") || path.isAbsolute(rel)) {
    throw new Error(`Refusing to write outside ${parent}: ${child}`);
  }
}

function insertBeforeMarker(
  source: string,
  marker: string,
  insertion: string,
  label: string,
): string {
  const idx = source.indexOf(marker);
  if (idx < 0) throw new Error(`${label}: missing marker ${marker}`);
  return source.slice(0, idx) + insertion + source.slice(idx);
}

function upsertStyles(stylesSource: string, id: string): string {
  const block = `@import "./${id}/light.css";\n@import "./${id}/dark.css";\n`;
  if (stylesSource.includes(`@import "./${id}/light.css";`)) {
    throw new Error(`styles.css already contains import for ${id}`);
  }
  return insertBeforeMarker(
    stylesSource,
    STYLE_IMPORT_END,
    block,
    "styles.css",
  );
}

function upsertIndex(
  indexSource: string,
  id: string,
  constName: string,
): string {
  const importLine = `import { ${constName} } from "./${id}";\n`;
  const registryLine = `  ${constName},\n`;
  if (indexSource.includes(`from "./${id}";`)) {
    throw new Error(`index.ts already imports ${id}`);
  }
  if (new RegExp(`\\b${constName}\\b`).test(indexSource)) {
    throw new Error(`index.ts already contains identifier ${constName}`);
  }
  let next = insertBeforeMarker(
    indexSource,
    INDEX_IMPORT_END,
    importLine,
    "index.ts",
  );
  next = insertBeforeMarker(next, INDEX_REGISTRY_END, registryLine, "index.ts");
  return next;
}

function writeFileAtomic(filePath: string, content: string): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmp = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmp, content);
  fs.renameSync(tmp, filePath);
}

function main(): void {
  const { id, label, dryRun } = parseArgs(process.argv);
  const root = process.cwd();
  const themesRoot = path.join(root, "src", "themes");
  const templateDir = path.join(themesRoot, "_template");
  const themeDir = getThemeDir(themesRoot, id);
  const stylesPath = path.join(themesRoot, "styles.css");
  const indexPath = path.join(themesRoot, "index.ts");

  ensureInside(themesRoot, themeDir);

  const existingIds = listThemeDirs(themesRoot);
  const idErrors = validateThemeId(id, existingIds);
  if (idErrors.length) {
    throw new Error(idErrors.join("\n"));
  }

  const constName = toConstName(id);
  if (!/^[a-z][A-Za-z0-9]*$/.test(constName)) {
    throw new Error(`Could not derive a safe const name from "${id}"`);
  }

  if (fs.existsSync(themeDir)) {
    throw new Error(`Theme folder already exists: ${themeDir}`);
  }

  for (const required of [
    path.join(templateDir, "index.ts"),
    path.join(templateDir, "light.css"),
    path.join(templateDir, "dark.css"),
    path.join(templateDir, "README.md"),
  ]) {
    if (!fs.existsSync(required)) {
      throw new Error(`Missing template file: ${required}`);
    }
  }

  const stylesSource = readText(stylesPath);
  const indexSource = readText(indexPath);
  const markerErrors = [
    ...validateStylesWiring(stylesSource, existingIds),
    ...validateIndexMarkers(indexSource),
  ].filter((e) => e.includes("marker"));
  if (markerErrors.length) {
    throw new Error(`Cannot safely edit registry:\n${markerErrors.join("\n")}`);
  }

  const vars = {
    THEME_ID: id,
    THEME_CONST: constName,
    THEME_LABEL: label,
    THEME_DESCRIPTION: `${label} theme palette.`,
    SWATCH_LIGHT: "#4f46e5",
    SWATCH_DARK: "#818cf8",
  };

  const files: Array<{ filePath: string; content: string }> = [
    {
      filePath: path.join(themeDir, "index.ts"),
      content: renderTemplate(
        readText(path.join(templateDir, "index.ts")),
        vars,
      ),
    },
    {
      filePath: path.join(themeDir, "light.css"),
      content: renderTemplate(
        readText(path.join(templateDir, "light.css")),
        vars,
      ),
    },
    {
      filePath: path.join(themeDir, "dark.css"),
      content: renderTemplate(
        readText(path.join(templateDir, "dark.css")),
        vars,
      ),
    },
    {
      filePath: path.join(themeDir, "README.md"),
      content: renderTemplate(
        readText(path.join(templateDir, "README.md")),
        vars,
      ),
    },
  ];

  const nextStyles = upsertStyles(stylesSource, id);
  const nextIndex = upsertIndex(indexSource, id, constName);

  // Validate rendered theme before writing.
  const renderedDef = {
    id,
    label,
    description: vars.THEME_DESCRIPTION,
    swatch: { light: vars.SWATCH_LIGHT, dark: vars.SWATCH_DARK },
  };
  const defErrors = validateThemeDefinition(renderedDef);
  if (defErrors.length)
    throw new Error(`Invalid theme definition:\n${defErrors.join("\n")}`);
  for (const mode of ["light", "dark"] as const) {
    const css =
      files.find((f) => f.filePath.endsWith(`${mode}.css`))?.content ?? "";
    const cssErrors = validateThemeCss({
      id,
      mode,
      css,
      source: `generated/${mode}.css`,
    });
    if (cssErrors.length) throw new Error(cssErrors.join("\n"));
  }
  const wiringErrors = validateStylesWiring(nextStyles, [...existingIds, id]);
  if (wiringErrors.length) throw new Error(wiringErrors.join("\n"));

  const plan = [
    `create ${path.relative(root, path.join(themeDir, "index.ts"))}`,
    `create ${path.relative(root, path.join(themeDir, "light.css"))}`,
    `create ${path.relative(root, path.join(themeDir, "dark.css"))}`,
    `create ${path.relative(root, path.join(themeDir, "README.md"))}`,
    `update src/themes/styles.css`,
    `update src/themes/index.ts`,
  ];

  if (dryRun) {
    console.log("Dry run — no files written.");
    for (const line of plan) console.log(`- ${line}`);
    return;
  }

  const originals = new Map<string, string | null>();
  const createdPaths: string[] = [];
  const remember = (filePath: string) => {
    if (!originals.has(filePath)) {
      originals.set(
        filePath,
        fs.existsSync(filePath) ? readText(filePath) : null,
      );
    }
  };

  try {
    for (const file of files) {
      remember(file.filePath);
      writeFileAtomic(file.filePath, file.content);
      createdPaths.push(file.filePath);
    }
    remember(stylesPath);
    writeFileAtomic(stylesPath, nextStyles);
    remember(indexPath);
    writeFileAtomic(indexPath, nextIndex);
  } catch (error) {
    // rollback
    for (const [filePath, original] of originals) {
      if (original === null) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } else {
        writeFileAtomic(filePath, original);
      }
    }
    // remove empty dir if we created it
    try {
      if (fs.existsSync(themeDir) && fs.readdirSync(themeDir).length === 0) {
        fs.rmdirSync(themeDir);
      }
    } catch {
      // ignore cleanup error
    }
    throw error;
  }

  console.log(`Created theme "${id}" (${label}).`);
  for (const line of plan) console.log(`- ${line}`);
  console.log(
    "Next: edit light.css/dark.css colors, then run: bun run test:themes",
  );
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`theme:create failed: ${message}`);
  process.exit(1);
}
