import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** WCAG contrast for the colour tokens in app/globals.css, light and dark. */
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

function block(selectorStart: string): Record<string, string> {
  const i = css.indexOf(selectorStart);
  const body = css.slice(css.indexOf("{", i) + 1, css.indexOf("}", i));
  const out: Record<string, string> = {};
  for (const m of body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)) out[m[1]!] = m[2]!;
  return out;
}

const light = block(":root {");
const dark = { ...light, ...block("@media (prefers-color-scheme: dark)") };

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
function ratio(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const TEXT: [string, string][] = [
  ["ink", "bg"],
  ["ink", "surface"],
  ["ink", "surface-2"],
  ["mute", "bg"],
  ["mute", "surface"],
  ["accent", "surface"],
  ["accent", "bg"],
  ["warn", "surface"],
  ["danger", "surface"],
  ["ok", "surface"],
  ["on-accent", "accent-fill"],
  ["on-inverse", "inverse"],
  ["on-hero", "hero"],
];

describe.each([
  ["light", light],
  ["dark", dark],
])("%s theme", (_, t) => {
  it.each(TEXT)("%s on %s is at least 4.5:1", (fg, bg) => {
    expect(t[fg], fg).toBeDefined();
    expect(t[bg], bg).toBeDefined();
    expect(ratio(t[fg]!, t[bg]!)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("fixed fills", () => {
  it("white on the red fill", () => expect(ratio("#ffffff", light["danger-fill"]!)).toBeGreaterThanOrEqual(4.5));
  it("black on yellow", () => expect(ratio("#0a0a0a", light.yellow!)).toBeGreaterThanOrEqual(4.5));
  it("white on the success blue", () => expect(ratio("#ffffff", "#0c5afc")).toBeGreaterThanOrEqual(4.5));
});
