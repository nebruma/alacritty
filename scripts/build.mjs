// Generates Alacritty themes (themes/<id>-<flavour>.toml) from @nebruma/palette.
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "themes");

const ANSI_NAMES = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

const section = (header, entries) =>
  [`[${header}]`, ...entries.map(([k, v]) => `${k} = ${JSON.stringify(v)}`)].join("\n");

/** Render one Alacritty TOML colour scheme for a resolved flavour. */
function render(f) {
  const c = f.colors;
  const onAccent = f.dark ? c.crust : c.base;
  const normal = ANSI_NAMES.map((name, i) => [name, f.ansi[i]]);
  const bright = ANSI_NAMES.map((name, i) => [name, f.ansi[i + 8]]);
  const dim = ANSI_NAMES.map((name, i) => [name, mix(f.ansi[i], c.base, 0.28)]);

  const blocks = [
    [
      `# ${theme.name} ${f.name} for Alacritty`,
      `# Generated from @nebruma/palette v${version} — do not edit by hand.`,
    ].join("\n"),
    section("colors.primary", [
      ["background", c.base],
      ["foreground", c.text],
      ["dim_foreground", c.subtext],
      ["bright_foreground", c.bright],
    ]),
    section("colors.cursor", [
      ["text", c.base],
      ["cursor", c.text],
    ]),
    section("colors.vi_mode_cursor", [
      ["text", onAccent],
      ["cursor", f.ui.accent],
    ]),
    section("colors.search.matches", [
      ["foreground", c.text],
      ["background", mix(c.base, f.ui.search, 0.28)],
    ]),
    section("colors.search.focused_match", [
      ["foreground", onAccent],
      ["background", f.ui.search],
    ]),
    section("colors.footer_bar", [
      ["foreground", c.subtext],
      ["background", c.mantle],
    ]),
    section("colors.hints.start", [
      ["foreground", onAccent],
      ["background", f.ui.search],
    ]),
    section("colors.hints.end", [
      ["foreground", c.text],
      ["background", c.surface1],
    ]),
    section("colors.selection", [
      ["text", c.text],
      ["background", c.sel],
    ]),
    section("colors.normal", normal),
    section("colors.bright", bright),
    section("colors.dim", dim),
  ];

  return blocks.join("\n\n") + "\n";
}

mkdirSync(outDir, { recursive: true });
for (const f of flavorList) {
  const file = `${theme.id}-${f.id}.toml`;
  writeFileSync(join(outDir, file), render(f));
  console.log(`alacritty: wrote themes/${file} (palette v${version})`);
}
