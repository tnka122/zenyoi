// Looks up theme colors and checks their contrast.
type ColorName = "blue" | "green" | "red";

interface Color {
  readonly name: ColorName;
  hex: string;
  lightness: number;
}

const MIN_CONTRAST = 4.5;
const HEX_PATTERN = /^#[0-9a-f]{6}$/i;

export class Palette {
  private readonly colors = new Map<ColorName, Color>();

  constructor(entries: Color[] = []) {
    for (const color of entries) {
      this.colors.set(color.name, color);
    }
  }

  find(name: ColorName): Color | undefined {
    return this.colors.get(name);
  }

  isReadable(name: ColorName, background = 15.1): boolean {
    const color = this.find(name);
    if (color === undefined || !HEX_PATTERN.test(color.hex)) return false;
    return ratio(color.lightness, background) >= MIN_CONTRAST;
  }

  describe(names: ColorName[]): Record<string, string> {
    const found = names.flatMap((name) => this.find(name) ?? []);
    return Object.fromEntries(found.map((c) => [c.name, `${c.name}: ${c.hex}`]));
  }
}

function ratio(a: number, b: number): number {
  return (Math.max(a, b) + 5) / (Math.min(a, b) + 5);
}
