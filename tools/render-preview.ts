/**
 * Renders the README preview images from src/palette.json.
 *
 * The images are mock-ups, not screenshots of a real application: this script lays out an
 * editor window and a terminal window in HTML using the palette colors, then asks headless
 * Chrome to capture them as PNG files under assets/.
 *
 * Syntax highlighting comes from a small regex tokenizer that only needs to handle the files
 * in samples/. It approximates the Zed theme's token mapping; details may differ from Zed.
 *
 *   deno task preview
 *
 * Set CHROME to the browser binary if it is not at the default macOS location.
 */

import type { Palette } from "../src/palette.ts";
import { adjustL, deriveShades, mix, withAlpha } from "../src/color.ts";
import { BRACKET_ACCENTS } from "../src/targets/zed.ts";

const DEFAULT_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTH = 1240;
const LINE_HEIGHT = 23;

// ──────────────────────────────────────────────────────────────────────────────
// Tokenizer
// ──────────────────────────────────────────────────────────────────────────────

/** Token classes map to CSS classes; "open" / "close" are bracket pairs colored by depth. */
type Kind =
  | "kw"
  | "fn"
  | "type"
  | "str"
  | "num"
  | "sym"
  | "const"
  | "prop"
  | "com"
  | "attr"
  | "op"
  | "punct"
  | "var"
  | "open"
  | "close"
  | "embed";

interface Token {
  kind: Kind;
  text: string;
}

/** A rule matches at the current position; `groups` splits one match into several tokens. */
interface Rule {
  re: RegExp;
  kind?: Kind;
  groups?: Kind[];
}

interface Language {
  rules: Rule[];
  /** Matches the interpolation opener inside strings, e.g. `#{` or `${`. */
  interpolation?: RegExp;
}

const BRACKETS: Rule[] = [
  { re: /[(\[{]/y, kind: "open" },
  { re: /[)\]}]/y, kind: "close" },
];

const elixir: Language = {
  interpolation: /#\{/g,
  rules: [
    { re: /"""[\s\S]*?"""/y, kind: "com" },
    { re: /"(?:\\.|[^"\\])*"/y, kind: "str" },
    { re: /#.*/y, kind: "com" },
    { re: /@\w+/y, kind: "attr" },
    { re: /::|\|>|->|==|>=|\\\\|[|+\/=]/y, kind: "op" },
    { re: /:\w+[?!]?/y, kind: "sym" },
    { re: /[a-z_]\w*:(?=\s)/y, kind: "sym" },
    { re: /&\d+/y, kind: "const" },
    { re: /&/y, kind: "op" },
    { re: /\d+(?:\.\d+)?/y, kind: "num" },
    { re: /(?:defmodule|defp|def|do|end|case|when|fn)\b/y, kind: "kw" },
    { re: /(?:nil|true|false)\b/y, kind: "const" },
    { re: /[A-Z]\w*/y, kind: "type" },
    { re: /(\.)([a-z_]\w*[?!]?)(?=\()/y, groups: ["punct", "fn"] },
    { re: /(\.)([a-z_]\w*)/y, groups: ["punct", "prop"] },
    { re: /[a-z_]\w*[?!]?(?=\()/y, kind: "fn" },
    { re: /%(?=\{)/y, kind: "punct" },
    ...BRACKETS,
    { re: /[,.]/y, kind: "punct" },
    { re: /[a-z_]\w*[?!]?/y, kind: "var" },
  ],
};

const typescript: Language = {
  interpolation: /\$\{/g,
  rules: [
    { re: /\/\/.*/y, kind: "com" },
    { re: /\/\^(?:\\.|\[[^\]]*\]|[^\/\\])+\/[a-z]*/y, kind: "str" },
    { re: /"(?:\\.|[^"\\])*"/y, kind: "str" },
    { re: /`(?:\\.|[^`\\])*`/y, kind: "str" },
    { re: /=>|===|>=|\?\?|[|!=+\/?]/y, kind: "op" },
    { re: /\d+(?:\.\d+)?/y, kind: "num" },
    {
      re: /(?:type|interface|const|export|class|private|readonly|for|of|return|if|function|new)\b/y,
      kind: "kw",
    },
    { re: /(?:this|undefined|false|true|null)\b/y, kind: "const" },
    { re: /(?:string|number|boolean)\b/y, kind: "type" },
    { re: /[A-Z][A-Z0-9_]+\b/y, kind: "const" },
    { re: /[A-Z]\w*/y, kind: "type" },
    { re: /(\.)([a-zA-Z_]\w*)(?=\()/y, groups: ["punct", "fn"] },
    { re: /(\.)([a-zA-Z_]\w*)/y, groups: ["punct", "prop"] },
    { re: /[a-zA-Z_]\w*(?=\()/y, kind: "fn" },
    // Interface members and class fields: an identifier that starts a declaration.
    { re: /(?<=^\s+(?:readonly )?)[a-z_]\w*(?=:)/my, kind: "prop" },
    { re: /(?<=readonly )[a-z_]\w*(?= =)/y, kind: "prop" },
    ...BRACKETS,
    { re: /[,.;:<>]/y, kind: "punct" },
    { re: /[a-zA-Z_]\w*/y, kind: "var" },
  ],
};

const rust: Language = {
  rules: [
    { re: /\/\/.*/y, kind: "com" },
    { re: /"(?:\\.|[^"\\])*"/y, kind: "str" },
    { re: /(#)(\[)(\w+)/y, groups: ["punct", "open", "attr"] },
    { re: /'[a-z_]\w*/y, kind: "var" },
    { re: /->|=>|>=|[=+\/&]/y, kind: "op" },
    { re: /\d+(?:\.\d+)?/y, kind: "num" },
    { re: /(?:use|const|pub|struct|enum|impl|fn|let|match)\b/y, kind: "kw" },
    { re: /(?:self|true|false)\b/y, kind: "const" },
    { re: /(?:f64|bool|str)\b/y, kind: "type" },
    { re: /[A-Z][A-Z0-9_]+\b/y, kind: "const" },
    { re: /[A-Z]\w*/y, kind: "type" },
    { re: /[a-z_]\w*!/y, kind: "fn" },
    { re: /(\.)([a-z_]\w*)(?=\()/y, groups: ["punct", "fn"] },
    { re: /(\.)([a-z_]\w*)/y, groups: ["punct", "prop"] },
    { re: /[a-z_]\w*(?=\()/y, kind: "fn" },
    // Struct field declarations.
    { re: /(?<=^\s+(?:pub )?)[a-z_]\w*(?=:)/my, kind: "prop" },
    ...BRACKETS,
    { re: /::|[,.;:<>|]/y, kind: "punct" },
    { re: /[a-z_]\w*/y, kind: "var" },
  ],
};

function tokenize(source: string, lang: Language): Token[] {
  const tokens: Token[] = [];
  let pos = 0;
  outer: while (pos < source.length) {
    for (const rule of lang.rules) {
      rule.re.lastIndex = pos;
      const m = rule.re.exec(source);
      if (!m || m[0].length === 0) continue;
      if (rule.groups) {
        rule.groups.forEach((kind, i) => tokens.push({ kind, text: m[i + 1] }));
      } else if (rule.kind === "str" && lang.interpolation) {
        tokens.push(...splitInterpolation(m[0], lang));
      } else {
        tokens.push({ kind: rule.kind!, text: m[0] });
      }
      pos += m[0].length;
      continue outer;
    }
    // Whitespace and anything unrecognized passes through unstyled.
    tokens.push({ kind: "var", text: source[pos] });
    pos++;
  }
  return tokens;
}

/** Splits `"a #{b} c"` into string / embed / (tokens of b) / embed / string. */
function splitInterpolation(text: string, lang: Language): Token[] {
  const out: Token[] = [];
  const opener = lang.interpolation!;
  let rest = text;
  while (true) {
    opener.lastIndex = 0;
    const m = opener.exec(rest);
    const close = m ? rest.indexOf("}", m.index) : -1;
    if (!m || close < 0) break;
    if (m.index > 0) out.push({ kind: "str", text: rest.slice(0, m.index) });
    out.push({ kind: "embed", text: m[0] });
    out.push(...tokenize(rest.slice(m.index + m[0].length, close), lang));
    out.push({ kind: "embed", text: "}" });
    rest = rest.slice(close + 1);
  }
  if (rest) out.push({ kind: "str", text: rest });
  return out;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Renders tokens to one HTML string per source line. */
function renderLines(
  tokens: Token[],
  highlightWord: string,
  selection: [start: number, end: number],
): string[] {
  const lines: string[] = [""];
  let depth = 0;
  let offset = 0;
  for (const t of tokens) {
    const end = offset + t.text.length;
    const selected = offset >= selection[0] && end <= selection[1];
    // A selection that cuts through a token would silently lose its highlight there.
    if (!selected && offset < selection[1] && end > selection[0]) {
      throw new Error(`Selection must start and end on token boundaries (at "${t.text}")`);
    }
    offset = end;
    let cls: string = t.kind;
    if (t.kind === "close") depth = Math.max(0, depth - 1);
    if (t.kind === "open" || t.kind === "close") cls = `b${depth % BRACKET_ACCENTS.length}`;
    if (t.kind === "open") depth++;
    if (t.text === highlightWord) cls += " ref";
    if (selected) cls += " sel";
    // Multi-line tokens (doc strings) are split so each line gets its own span.
    t.text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push("");
      if (part === "") return;
      const html = escapeHtml(part);
      const plain = /^\s+$/.test(part) && !selected;
      lines[lines.length - 1] += plain ? html : `<span class="${cls}">${html}</span>`;
    });
  }
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

// ──────────────────────────────────────────────────────────────────────────────
// HTML
// ──────────────────────────────────────────────────────────────────────────────

function baseCss(p: Palette): string {
  const c = p.colors;
  const a = c.ansi;
  const u = c.ui;
  const d = deriveShades(c.background, u.border);
  const muted = adjustL(c.foreground, -0.12);
  return `
:root {
  --bg: ${c.background}; --fg: ${c.foreground}; --surface: ${d.surface}; --chrome: ${d.chrome};
  --border: ${u.border}; --muted: ${muted}; --comment: ${a.brightBlack};
  --line-number: ${u.lineNumber}; --active-line: ${u.activeLine};
  --hover: ${mix(d.surface, u.border, 0.5)}; --selected: ${u.border};
  --selection: ${withAlpha(a.blue, 0x40)}; --reference: ${withAlpha(a.blue, 0x20)};
  --red: ${a.red}; --green: ${a.green}; --yellow: ${a.yellow}; --blue: ${a.blue};
  --magenta: ${a.magenta}; --cyan: ${a.cyan}; --purple: ${u.purple};
  --black: ${a.black}; --white: ${a.white}; --bright-white: ${a.brightWhite};
  --cursor: ${c.cursor};
}
* { box-sizing: border-box; }
html, body { margin: 0; background: transparent; }
body { width: ${WIDTH}px; font: 14px/${LINE_HEIGHT}px Menlo, "SF Mono", Consolas, monospace;
  color: var(--fg); -webkit-font-smoothing: antialiased; }
.window { width: ${WIDTH}px; border: 1px solid var(--border); border-radius: 12px;
  overflow: hidden; background: var(--bg); }
.titlebar { height: 38px; background: var(--chrome); display: flex; align-items: center;
  padding: 0 14px; color: var(--muted); font-size: 13px; }
.lights { display: flex; gap: 8px; width: 80px; }
.lights i { width: 12px; height: 12px; border-radius: 50%; background: var(--line-number); }
.titlebar .title { flex: 1; text-align: center; margin-right: 80px; }
pre { margin: 0; font: inherit; }
.kw, .op { color: var(--magenta); } .fn { color: var(--blue); }
.type, .const, .attr { color: var(--cyan); } .str { color: var(--green); }
.num, .sym { color: var(--yellow); } .prop { color: var(--purple); }
.com { color: var(--comment); } .punct, .embed { color: var(--muted); }
${BRACKET_ACCENTS.map((hex, i) => `.b${i} { color: ${hex}; }`).join(" ")}
.ref { background: var(--reference); border-radius: 2px; }
.red { color: var(--red); } .green { color: var(--green); } .yellow { color: var(--yellow); }
.blue { color: var(--blue); } .magenta { color: var(--magenta); } .cyan { color: var(--cyan); }
.dim { color: var(--comment); } .bold { color: var(--white); font-weight: 600; }
`;
}

const page = (p: Palette, css: string, body: string) =>
  `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${baseCss(p)}${css}</style></head>` +
  `<body>${body}</body></html>`;

const titlebar = (title: string) =>
  `<div class="titlebar"><div class="lights"><i></i><i></i><i></i></div>` +
  `<div class="title">${title}</div></div>`;

interface EditorSpec {
  file: string;
  label: string;
  lang: Language;
  activeLine: number;
  highlightWord: string;
  selection?: { line: number; text: string };
}

const TREE: [indent: number, name: string, cls?: string][] = [
  [0, "▾ zenyoi"],
  [1, "▸ dist"],
  [1, "▾ samples"],
  [2, "sample.ex"],
  [2, "sample.rs"],
  [2, "sample.ts"],
  [1, "▾ src"],
  [2, "▸ targets"],
  [2, "color.ts"],
  [2, "palette.json", "yellow"],
  [2, "palette.ts"],
  [1, "▸ tmp", "dim"],
  [1, "build.ts"],
  [1, "deno.json"],
  [1, "README.md", "green"],
];

/** Character offsets of `text` on the given 1-based line; empty when it is not found. */
function selectionRange(source: string, sel: EditorSpec["selection"]): [number, number] {
  if (!sel) return [0, 0];
  const before = source.split("\n").slice(0, sel.line - 1);
  const lineStart = before.reduce((n, line) => n + line.length + 1, 0);
  const start = source.indexOf(sel.text, lineStart);
  if (start < 0 || source.slice(lineStart, start).includes("\n")) {
    throw new Error(`Selection text not found on line ${sel.line}: ${sel.text}`);
  }
  return [start, start + sel.text.length];
}

function editorPage(
  p: Palette,
  spec: EditorSpec,
  source: string,
): { html: string; height: number } {
  const lines = renderLines(
    tokenize(source, spec.lang),
    spec.highlightWord,
    selectionRange(source, spec.selection),
  );
  const files = ["sample.ex", "sample.ts", "sample.rs"];
  const tabs = [spec.file, ...files.filter((f) => f !== spec.file)]
    .map((f, i) => `<span class="${i === 0 ? "tab active" : "tab"}">${f}</span>`).join("");
  const tree = TREE.map(([indent, name, cls], i) => {
    const state = name === spec.file ? " selected" : i === 8 ? " hover" : "";
    return `<div class="row${state} ${cls ?? ""}" style="padding-left:${
      14 + indent * 16
    }px">${name}</div>`;
  }).join("");
  const code = lines.map((html, i) => {
    const n = i + 1;
    const cursor = n === spec.activeLine ? `<span class="cursor"></span>` : "";
    return `<div class="line${n === spec.activeLine ? " active" : ""}">` +
      `<span class="ln">${n}</span><span class="src">${html || " "}${cursor}</span></div>`;
  }).join("");
  const css = `
.body { display: flex; }
.panel { width: 210px; background: var(--surface); border-right: 1px solid var(--border);
  padding: 8px 0; font-size: 13px; flex: none; }
.row { padding-right: 10px; white-space: pre; }
.row.selected { background: var(--selected); } .row.hover { background: var(--hover); }
.main { flex: 1; min-width: 0; }
.tabs { display: flex; background: var(--surface); border-bottom: 1px solid var(--border);
  font-size: 13px; height: 34px; }
.tab { padding: 5px 18px; color: var(--muted); border-right: 1px solid var(--border); }
.tab.active { background: var(--bg); color: var(--fg); }
.code { padding: 10px 0; }
.line { display: flex; white-space: pre; }
.line.active { background: var(--active-line); }
.ln { width: 52px; padding-right: 18px; text-align: right; color: var(--line-number); flex: none; }
.line.active .ln { color: var(--fg); }
.sel { background: var(--selection); border-radius: 0; }
.cursor { display: inline-block; width: 2px; height: 17px; background: var(--cursor);
  vertical-align: -3px; }
.status { height: 28px; background: var(--surface); border-top: 1px solid var(--border);
  display: flex; justify-content: space-between; align-items: center; padding: 0 14px;
  color: var(--muted); font-size: 12px; }
`;
  const body = `<div class="window">${titlebar("zenyoi")}<div class="body">` +
    `<div class="panel">${tree}</div><div class="main"><div class="tabs">${tabs}</div>` +
    `<div class="code">${code}</div></div></div>` +
    `<div class="status"><span>main</span><span>${spec.label}</span></div></div>`;
  // title bar + tab bar + code padding + status bar + window border
  const height = 38 + 34 + 20 + lines.length * LINE_HEIGHT + 28 + 2;
  return { html: page(p, css, body), height };
}

function terminalPage(p: Palette): { html: string; height: number } {
  const a = p.colors.ansi;
  const prompt = (cmd: string) =>
    `<span class="blue">zenyoi</span> <span class="magenta">main</span> ` +
    `<span class="green">❯</span> ${cmd}`;
  const swatch = (hex: string) => `<span class="sw" style="background:${hex}"></span>`;
  const normal = [a.black, a.red, a.green, a.yellow, a.blue, a.magenta, a.cyan, a.white];
  const bright = [
    a.brightBlack,
    a.brightRed,
    a.brightGreen,
    a.brightYellow,
    a.brightBlue,
    a.brightMagenta,
    a.brightCyan,
    a.brightWhite,
  ];
  const lines = [
    prompt("git status --short --branch"),
    `## <span class="green">main</span>`,
    `<span class="green">A </span> samples/sample.ex`,
    ` <span class="red">M</span> src/palette.json`,
    `<span class="red">??</span> assets/`,
    "",
    prompt("git diff src/palette.json"),
    `<span class="bold">diff --git a/src/palette.json b/src/palette.json</span>`,
    `<span class="cyan">@@ -11,7 +11,7 @@</span>`,
    `     "ansi": {`,
    `<span class="red">-      "black": "#22262c",</span>`,
    `<span class="green">+      "black": "#363c46",</span>`,
    `       "red": "#d47a7a",`,
    "",
    prompt("deno task build"),
    `<span class="green">Task</span> <span class="cyan">build</span> deno run --allow-read --allow-write build.ts`,
    `<span class="green">✓</span> dist/ghostty/Zenyoi`,
    `<span class="green">✓</span> dist/iterm2/Zenyoi.itermcolors`,
    `<span class="green">✓</span> dist/zed/zenyoi.json`,
    "",
    prompt("git log --oneline -2"),
    `<span class="yellow">3f2a91c</span> (<span class="cyan">HEAD -&gt;</span> <span class="green">main</span>) feat: add Zenyoi theme for Ghostty, iTerm2, and Zed`,
    `<span class="yellow">a07d5e2</span> init`,
    "",
    `<span class="dim">normal</span>  ${normal.map(swatch).join("")}`,
    `<span class="dim">bright</span>  ${bright.map(swatch).join("")}`,
    "",
    prompt(`<span class="block"> </span>`),
  ];
  const css = `
.term { padding: 14px 18px; white-space: pre; }
.sw { display: inline-block; width: 56px; height: 17px; vertical-align: -3px; }
.block { background: var(--cursor); }
`;
  const body = `<div class="window">${titlebar("zenyoi")}` +
    `<pre class="term">${lines.join("\n")}</pre></div>`;
  const height = 38 + 28 + lines.length * LINE_HEIGHT + 2;
  return { html: page(p, css, body), height };
}

// ──────────────────────────────────────────────────────────────────────────────
// Capture
// ──────────────────────────────────────────────────────────────────────────────

async function capture(chrome: string, html: string, height: number, out: string): Promise<void> {
  const dir = await Deno.makeTempDir({ prefix: "zenyoi-preview-" });
  try {
    const htmlPath = `${dir}/page.html`;
    await Deno.writeTextFile(htmlPath, html);
    const { success, stderr } = await new Deno.Command(chrome, {
      args: [
        "--headless=new",
        "--hide-scrollbars",
        "--force-device-scale-factor=2",
        "--default-background-color=00000000",
        `--user-data-dir=${dir}/profile`,
        `--window-size=${WIDTH},${height}`,
        `--screenshot=${out}`,
        `file://${htmlPath}`,
      ],
      stdout: "null",
      stderr: "piped",
    }).output();
    if (!success) throw new Error(`Chrome failed for ${out}: ${new TextDecoder().decode(stderr)}`);
  } finally {
    await Deno.remove(dir, { recursive: true });
  }
}

async function main(): Promise<void> {
  const palette = JSON.parse(await Deno.readTextFile("src/palette.json")) as Palette;
  const chrome = Deno.env.get("CHROME") ?? DEFAULT_CHROME;
  await Deno.mkdir("assets", { recursive: true });

  const editors: (EditorSpec & { out: string })[] = [
    {
      file: "sample.ex",
      label: "Elixir",
      lang: elixir,
      out: "assets/preview-elixir.png",
      activeLine: 17,
      highlightWord: "fetch",
      selection: { line: 26, text: "ratio(l, background)" },
    },
    {
      file: "sample.ts",
      label: "TypeScript",
      lang: typescript,
      out: "assets/preview-typescript.png",
      activeLine: 22,
      highlightWord: "find",
      selection: { line: 29, text: "ratio(color.lightness, background)" },
    },
    {
      file: "sample.rs",
      label: "Rust",
      lang: rust,
      out: "assets/preview-rust.png",
      activeLine: 30,
      highlightWord: "fetch",
      selection: { line: 38, text: "ratio(color.lightness, background)" },
    },
  ];

  for (const spec of editors) {
    const source = await Deno.readTextFile(`samples/${spec.file}`);
    const { html, height } = editorPage(palette, spec, source);
    await capture(chrome, html, height, spec.out);
    console.log(`✓ ${spec.out}`);
  }

  const terminal = terminalPage(palette);
  await capture(chrome, terminal.html, terminal.height, "assets/preview-terminal.png");
  console.log("✓ assets/preview-terminal.png");
}

if (import.meta.main) {
  await main();
}
