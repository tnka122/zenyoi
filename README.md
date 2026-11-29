# Zenyoi

Zenyoi (宵, dusk) is a calm, blue-tinted dark theme for Zed, Ghostty, and iTerm2.
Every target file is generated from a single palette definition, `src/palette.json`.

## Preview

![TypeScript sample rendered with the Zenyoi palette](assets/preview-typescript.png)

![Terminal output rendered with the Zenyoi ANSI colors](assets/preview-terminal.png)

<details>
<summary>Elixir and Rust</summary>

![Elixir sample rendered with the Zenyoi palette](assets/preview-elixir.png)

![Rust sample rendered with the Zenyoi palette](assets/preview-rust.png)

</details>

These images are mock-ups rendered from `src/palette.json` by `deno task preview`, not screenshots of a real application.
Token colors approximate the Zed theme, so details may differ from what your editor shows.
The source files are in [`samples/`](samples).

## Color palette

See [`src/palette.json`](src/palette.json) for the full definition.
That file is the source of truth; the table below is only an overview.

| Role        | Color     | Usage                           |
| ----------- | --------- | ------------------------------- |
| background  | `#22262c` | Editor / terminal background    |
| foreground  | `#acb4be` | Body text                       |
| comment     | `#677389` | Comments                        |
| red         | `#d47a7a` | Errors / deletions              |
| green       | `#91be8e` | Success / additions / strings   |
| yellow      | `#cda18a` | Warnings / numbers              |
| blue        | `#7dbae3` | Functions / links / cursor      |
| magenta     | `#d398c9` | Keywords / operators            |
| cyan        | `#80bdc6` | Types / constants               |
| purple      | `#aa96d5` | Properties                      |

Most syntax colors are aligned to **L\*≈70-73** in CIE Lab so that they share the same perceived lightness.
Red and purple are intentionally lower.

## Installation

### Ghostty

```bash
cp dist/ghostty/Zenyoi ~/.config/ghostty/themes/Zenyoi
```

Add the following to your Ghostty config:

```
theme = Zenyoi
```

### iTerm2

1. Open `Settings` → `Profiles` → `Colors`.
2. Choose `Color Presets...` → `Import...` and select `dist/iterm2/Zenyoi.itermcolors`.
3. Choose `Zenyoi` from `Color Presets...`.

### Zed

On macOS / Linux:

```bash
mkdir -p ~/.config/zed/themes
cp dist/zed/zenyoi.json ~/.config/zed/themes/
```

On Windows (PowerShell):

```powershell
New-Item -ItemType Directory -Force "$env:APPDATA\Zed\themes" | Out-Null
Copy-Item dist\zed\zenyoi.json "$env:APPDATA\Zed\themes\"
```

Open the command palette, run `theme selector: toggle`, and select `Zenyoi`.

## Build

```bash
deno task build
```

Edit `src/palette.json` and run the build again to regenerate the files for every target.

To regenerate the preview images, run the command below.
It requires Google Chrome and assumes the default macOS install path; set `CHROME` to the browser binary on other platforms or to use another Chromium-based browser.

```bash
deno task preview
```

## License

[MIT](LICENSE)

## Acknowledgments

Zenyoi is inspired by the following themes.

- From the Ghostty themes in [iTerm2-Color-Schemes](https://github.com/mbadolato/iTerm2-Color-Schemes)
  - Zenwritten Dark
  - Aizen Dark
- [Zenith](https://github.com/bkuzmanoski/vscode-theme-zenith)
