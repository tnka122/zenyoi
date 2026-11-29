import type { Palette } from "../palette.ts";
import { hexToRgb } from "../color.ts";

function itermComponent(value: number): string {
  // iTerm2 expects sRGB components as 0.0..1.0 floats.
  return (value / 255).toFixed(16);
}

function itermColorBlock(hex: string): string {
  const [r, g, b] = hexToRgb(hex);
  return [
    "  <dict>",
    "    <key>Alpha Component</key>",
    "    <real>1</real>",
    "    <key>Blue Component</key>",
    `    <real>${itermComponent(b)}</real>`,
    "    <key>Color Space</key>",
    "    <string>sRGB</string>",
    "    <key>Green Component</key>",
    `    <real>${itermComponent(g)}</real>`,
    "    <key>Red Component</key>",
    `    <real>${itermComponent(r)}</real>`,
    "  </dict>",
  ].join("\n");
}

export function buildIterm2(p: Palette): string {
  const c = p.colors;
  const a = c.ansi;
  const u = c.ui;

  const entries: Array<[string, string]> = [
    ["Ansi 0 Color", a.black],
    ["Ansi 1 Color", a.red],
    ["Ansi 2 Color", a.green],
    ["Ansi 3 Color", a.yellow],
    ["Ansi 4 Color", a.blue],
    ["Ansi 5 Color", a.magenta],
    ["Ansi 6 Color", a.cyan],
    ["Ansi 7 Color", a.white],
    ["Ansi 8 Color", a.brightBlack],
    ["Ansi 9 Color", a.brightRed],
    ["Ansi 10 Color", a.brightGreen],
    ["Ansi 11 Color", a.brightYellow],
    ["Ansi 12 Color", a.brightBlue],
    ["Ansi 13 Color", a.brightMagenta],
    ["Ansi 14 Color", a.brightCyan],
    ["Ansi 15 Color", a.brightWhite],
    ["Background Color", c.background],
    ["Foreground Color", c.foreground],
    ["Bold Color", u.boldColor],
    ["Cursor Color", c.cursor],
    ["Cursor Text Color", c.cursorText],
    ["Selection Color", c.selectionBackground],
    ["Selected Text Color", c.selectionForeground],
    ["Badge Color", u.badgeColor],
    ["Link Color", u.linkColor],
  ];

  const body = entries
    .map(([key, hex]) => `  <key>${key}</key>\n${itermColorBlock(hex)}`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
${body}
</dict>
</plist>
`;
}
