import type { Palette } from "../palette.ts";

export function buildGhostty(p: Palette): string {
  const c = p.colors;
  const a = c.ansi;
  return `# ${p.name} - Ghostty Theme
# ${p.description}

background = ${c.background}
foreground = ${c.foreground}

cursor-color = ${c.cursor}
cursor-text = ${c.cursorText}

selection-background = ${c.selectionBackground}
selection-foreground = ${c.selectionForeground}

# Normal colors
palette = 0=${a.black}
palette = 1=${a.red}
palette = 2=${a.green}
palette = 3=${a.yellow}
palette = 4=${a.blue}
palette = 5=${a.magenta}
palette = 6=${a.cyan}
palette = 7=${a.white}

# Bright colors
palette = 8=${a.brightBlack}
palette = 9=${a.brightRed}
palette = 10=${a.brightGreen}
palette = 11=${a.brightYellow}
palette = 12=${a.brightBlue}
palette = 13=${a.brightMagenta}
palette = 14=${a.brightCyan}
palette = 15=${a.brightWhite}
`;
}
