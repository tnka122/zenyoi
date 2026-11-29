/**
 * Color utilities and derived UI shades.
 *
 * All color math is HSL-based. For perceptual (CIE Lab L*) tuning we compute
 * candidate hex values out-of-band (deno eval) and bake the results into the
 * palette; this module only needs HSL adjustments for runtime derivation.
 */

export type Rgb = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }
  return [h, s, l];
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) {
    const v = l * 255;
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hk = h / 360;
  return [
    hue2rgb(p, q, hk + 1 / 3) * 255,
    hue2rgb(p, q, hk) * 255,
    hue2rgb(p, q, hk - 1 / 3) * 255,
  ];
}

export function adjustL(hex: string, deltaL: number): string {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const newL = Math.max(0, Math.min(1, l + deltaL));
  const [nr, ng, nb] = hslToRgb(h, s, newL);
  return rgbToHex(nr, ng, nb);
}

/** Linear RGB-channel blend of two hex colors; t=0 returns `a`, t=1 returns `b`. */
export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

/** Append an 8-bit alpha (0..255) to a 6-digit hex, producing "#rrggbbaa". */
export function withAlpha(hex: string, alpha8: number): string {
  const aa = Math.round(Math.max(0, Math.min(255, alpha8)))
    .toString(16)
    .padStart(2, "0");
  return `${hex}${aa}`;
}

// ──────────────────────────────────────────────────────────────────────────────
// Derived UI shades (computed from the base background)
// ──────────────────────────────────────────────────────────────────────────────

export interface DerivedShades {
  // Three-layer hierarchy modeled after Zed's One Dark:
  //   editor (darkest, palette.background) → surface (middle) → chrome (brightest frame)
  surface: string; // panels, sidebar, tab bar, inactive tab, elevated surfaces (+3.5% L)
  chrome: string; // window background, title bar, status bar (+9% L)
  elevated: string; // input / dropdown (same level as surface in One Dark)
  borderVariant: string; // softer border (-0.5% L from border)
}

export function deriveShades(bg: string, border: string): DerivedShades {
  return {
    surface: adjustL(bg, 0.035),
    chrome: adjustL(bg, 0.09),
    elevated: adjustL(bg, 0.035),
    borderVariant: adjustL(border, -0.005),
  };
}
