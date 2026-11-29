import type { Palette } from "../palette.ts";
import { adjustL, deriveShades, mix, withAlpha } from "../color.ts";

/** Bracket pair colors (pink / blue / green), tuned to CIE Lab L*=64. */
export const BRACKET_ACCENTS = ["#c08e9b", "#7b9dcd", "#69a978"];

export function buildZed(p: Palette): string {
  const c = p.colors;
  const a = c.ansi;
  const u = c.ui;
  const d = deriveShades(c.background, u.border);
  const muted = adjustL(c.foreground, -0.12);
  // Hover sits halfway between the panel surface and the selected-row color (u.border).
  const hover = mix(d.surface, u.border, 0.5);

  // Layer assignment (mirrors Zed's One Dark structure):
  //   c.background → editor body, gutter, active tab, toolbar/breadcrumbs
  //   d.surface    → panels, sidebar, tab bar, inactive tabs, elevated surfaces
  //   d.chrome     → window background ("background" key), title bar, status bar
  const style = {
    "background": d.chrome,
    "editor.background": c.background,
    "editor.gutter.background": c.background,
    "editor.foreground": c.foreground,
    "editor.line_number": u.lineNumber,
    "editor.active_line_number": u.activeLineNumber,
    "editor.active_line.background": u.activeLine,
    "editor.highlighted_line.background": u.activeLine,
    "editor.subheader.background": d.surface,
    "editor.indent_guide": u.indentGuide,
    "editor.indent_guide_active": u.activeIndentGuide,
    "toolbar.background": c.background,
    "border": u.border,
    "border.variant": d.borderVariant,
    "element.background": d.surface,
    "element.hover": hover,
    "element.selected": u.border,
    "ghost_element.hover": hover,
    "ghost_element.selected": u.border,
    "text": c.foreground,
    "text.muted": muted,
    "text.disabled": a.brightBlack,
    "text.accent": a.blue,
    "icon": c.foreground,
    "icon.muted": muted,
    "icon.disabled": a.brightBlack,
    "icon.accent": a.blue,
    "ignored": a.brightBlack,
    "ignored.background": withAlpha(a.brightBlack, 0x1a),
    "ignored.border": d.borderVariant,
    "hidden": a.brightBlack,
    "hidden.background": withAlpha(a.brightBlack, 0x1a),
    "hidden.border": d.borderVariant,
    "element.disabled": d.surface,
    "ghost_element.disabled": d.surface,
    "border.disabled": d.borderVariant,
    "status_bar.background": d.surface,
    "title_bar.background": d.chrome,
    "title_bar.inactive_background": d.surface,
    "panel.background": d.surface,
    "surface.background": d.surface,
    "elevated_surface.background": d.elevated,
    "tab_bar.background": d.surface,
    "tab.active_background": c.background,
    "tab.inactive_background": d.surface,
    "scrollbar.thumb.background": withAlpha(u.border, 0x80),
    "scrollbar.track.background": withAlpha(c.background, 0x00),
    "terminal.background": c.background,
    "terminal.foreground": c.foreground,
    "terminal.ansi.black": a.black,
    "terminal.ansi.red": a.red,
    "terminal.ansi.green": a.green,
    "terminal.ansi.yellow": a.yellow,
    "terminal.ansi.blue": a.blue,
    "terminal.ansi.magenta": a.magenta,
    "terminal.ansi.cyan": a.cyan,
    "terminal.ansi.white": a.white,
    "terminal.ansi.bright_black": a.brightBlack,
    "terminal.ansi.bright_red": a.brightRed,
    "terminal.ansi.bright_green": a.brightGreen,
    "terminal.ansi.bright_yellow": a.brightYellow,
    "terminal.ansi.bright_blue": a.brightBlue,
    "terminal.ansi.bright_magenta": a.brightMagenta,
    "terminal.ansi.bright_cyan": a.brightCyan,
    "terminal.ansi.bright_white": a.brightWhite,
    "created": a.green,
    "modified": a.yellow,
    "deleted": a.red,
    "conflict": a.magenta,
    "error": a.red,
    "error.background": withAlpha(a.red, 0x15),
    "warning": a.yellow,
    "warning.background": withAlpha(a.yellow, 0x15),
    "info": a.blue,
    "info.background": withAlpha(a.blue, 0x15),
    "hint": withAlpha(c.foreground, 0x99),
    "hint.background": withAlpha(a.brightBlack, 0x1a),
    "hint.border": d.borderVariant,
    "success": a.green,
    "success.background": withAlpha(a.green, 0x15),
    "search.match_background": withAlpha(a.yellow, 0x40),
    "search.active_match_background": u.findMatchBackground,
    "editor.document_highlight.read_background": withAlpha(a.blue, 0x20),
    "editor.document_highlight.write_background": withAlpha(a.blue, 0x20),
    "players": [
      {
        "cursor": c.cursor,
        "background": withAlpha(c.cursor, 0x20),
        "selection": withAlpha(a.blue, 0x40),
      },
    ],
    "accents": BRACKET_ACCENTS,
    "syntax": {
      "keyword": { "color": a.magenta },
      "function": { "color": a.blue },
      "type": { "color": a.cyan },
      "variable": { "color": c.foreground },
      "variable.special": { "color": a.cyan },
      "constant": { "color": a.cyan },
      "number": { "color": a.yellow },
      "string": { "color": a.green },
      "string.special": { "color": a.cyan },
      "string.special.symbol": { "color": a.yellow },
      "comment": { "color": a.brightBlack },
      "comment.doc": { "color": a.brightBlack },
      "punctuation": { "color": muted },
      "punctuation.bracket": { "color": muted },
      "operator": { "color": a.magenta },
      "attribute": { "color": a.cyan },
      "tag": { "color": a.red },
      "label": { "color": a.blue },
      "link_text": { "color": a.blue },
      "link_uri": { "color": a.cyan },
      "boolean": { "color": a.cyan },
      "property": { "color": u.purple },
      "embedded": { "color": a.magenta },
      "title": { "color": a.blue },
      "emphasis": { "color": a.cyan, "font_style": "italic" },
      "emphasis.strong": { "color": a.cyan, "font_weight": 700 },
      "text.literal": { "color": a.green },
    },
  };

  const family = {
    "$schema": "https://zed.dev/schema/themes/v0.2.0.json",
    "name": p.name,
    "author": p.author,
    "themes": [
      {
        "name": p.name,
        "appearance": p.appearance,
        "style": style,
      },
    ],
  };

  return JSON.stringify(family, null, 2) + "\n";
}
