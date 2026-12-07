import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const HEX = /^#[0-9a-f]{6}$/i;
const ANSI_NAMES = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];

/** Minimal TOML section parser for string key-value tables. */
function parseToml(text) {
  const tables = {};
  let current = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const header = line.match(/^\[([a-z0-9_.-]+)\]$/i);
    if (header) {
      current = header[1];
      tables[current] = {};
      continue;
    }
    const kv = line.match(/^([a-z0-9_]+)\s*=\s*"([^"]*)"$/i);
    assert.ok(kv && current, `malformed TOML line: ${line}`);
    tables[current][kv[1]] = kv[2];
  }
  return tables;
}

const REQUIRED_SECTIONS = {
  "colors.primary": ["background", "foreground", "dim_foreground", "bright_foreground"],
  "colors.cursor": ["text", "cursor"],
  "colors.vi_mode_cursor": ["text", "cursor"],
  "colors.search.matches": ["foreground", "background"],
  "colors.search.focused_match": ["foreground", "background"],
  "colors.footer_bar": ["foreground", "background"],
  "colors.hints.start": ["foreground", "background"],
  "colors.hints.end": ["foreground", "background"],
  "colors.selection": ["text", "background"],
  "colors.normal": ANSI_NAMES,
  "colors.bright": ANSI_NAMES,
  "colors.dim": ANSI_NAMES,
};

describe("alacritty themes", () => {
  for (const f of flavorList) {
    const file = `${theme.id}-${f.id}.toml`;
    const text = readFileSync(join(root, "themes", file), "utf8");

    it(`${file} contains no invalid tokens`, () => {
      assert.doesNotMatch(text, /\b(undefined|null|NaN)\b/);
    });

    it(`${file} defines every Alacritty TOML section and valid hex colours`, () => {
      const toml = parseToml(text);
      for (const [sec, keys] of Object.entries(REQUIRED_SECTIONS)) {
        assert.ok(toml[sec], `missing section [${sec}]`);
        for (const key of keys) {
          const val = toml[sec][key];
          assert.ok(val, `missing ${sec}.${key}`);
          assert.match(val, HEX, `invalid hex for ${sec}.${key}: ${val}`);
        }
      }

      assert.equal(toml["colors.primary"].background, f.colors.base);
      assert.equal(toml["colors.primary"].foreground, f.colors.text);
      assert.equal(toml["colors.cursor"].cursor, f.colors.text);
      assert.equal(toml["colors.selection"].background, f.colors.sel);

      ANSI_NAMES.forEach((name, i) => {
        assert.equal(toml["colors.normal"][name], f.ansi[i], `mismatch at normal.${name}`);
        assert.equal(toml["colors.bright"][name], f.ansi[i + 8], `mismatch at bright.${name}`);
      });
    });
  }
});
