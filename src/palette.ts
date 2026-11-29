/**
 * Palette type definitions — the shape of src/palette.json,
 * the single source of truth for all theme targets.
 */

export interface AnsiColors {
  black: string;
  red: string;
  green: string;
  yellow: string;
  blue: string;
  magenta: string;
  cyan: string;
  white: string;
  brightBlack: string;
  brightRed: string;
  brightGreen: string;
  brightYellow: string;
  brightBlue: string;
  brightMagenta: string;
  brightCyan: string;
  brightWhite: string;
}

export interface UiColors {
  border: string;
  activeLine: string;
  lineNumber: string;
  activeLineNumber: string;
  indentGuide: string;
  activeIndentGuide: string;
  findMatchBackground: string;
  linkColor: string;
  boldColor: string;
  badgeColor: string;
  purple: string;
}

export interface Palette {
  name: string;
  author: string;
  description: string;
  appearance: "dark" | "light";
  colors: {
    background: string;
    foreground: string;
    cursor: string;
    cursorText: string;
    selectionBackground: string;
    selectionForeground: string;
    ansi: AnsiColors;
    ui: UiColors;
  };
}
