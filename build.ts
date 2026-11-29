/**
 * Zenyoi theme build script.
 *
 * Reads src/palette.json and emits theme files for Ghostty, iTerm2, and Zed
 * into dist/.
 *
 * Each target's generator lives in src/targets/; shared types and color math are in
 * src/palette.ts and src/color.ts.
 *
 *   deno run --allow-read --allow-write build.ts
 */

import type { Palette } from "./src/palette.ts";
import { buildGhostty } from "./src/targets/ghostty.ts";
import { buildIterm2 } from "./src/targets/iterm2.ts";
import { buildZed } from "./src/targets/zed.ts";

async function ensureDir(path: string): Promise<void> {
  await Deno.mkdir(path, { recursive: true });
}

async function main(): Promise<void> {
  const raw = await Deno.readTextFile("src/palette.json");
  const palette = JSON.parse(raw) as Palette;

  await Promise.all([
    ensureDir("dist/ghostty"),
    ensureDir("dist/iterm2"),
    ensureDir("dist/zed"),
  ]);

  await Promise.all([
    Deno.writeTextFile("dist/ghostty/Zenyoi", buildGhostty(palette)),
    Deno.writeTextFile("dist/iterm2/Zenyoi.itermcolors", buildIterm2(palette)),
    Deno.writeTextFile("dist/zed/zenyoi.json", buildZed(palette)),
  ]);

  console.log("✓ dist/ghostty/Zenyoi");
  console.log("✓ dist/iterm2/Zenyoi.itermcolors");
  console.log("✓ dist/zed/zenyoi.json");
}

if (import.meta.main) {
  await main();
}
