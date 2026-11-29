# Zenyoi

ターミナル（Ghostty / iTerm2）とエディタ（Zed）のための統一カラーテーマです。
単一のパレット定義（`src/palette.json`）から各ターゲット用ファイルを自動生成しています。

## スクリーンショット

> _coming soon_

## カラーパレット

完全な定義は [`src/palette.json`](src/palette.json) を参照してください。色の値はそちらが正で、以下の表は概要です。

| 役割        | プレビュー | 用途                        |
| ----------- | --------- | -------------------------- |
| background  | `#22262c` | エディタ / ターミナル背景    |
| foreground  | `#acb4be` | 本文テキスト                 |
| comment     | `#677389` | コメント / 行番号            |
| red         | `#d47a7a` | エラー / 削除               |
| green       | `#91be8e` | 成功 / 追加 / 文字列        |
| yellow      | `#cda18a` | 警告 / 数値                 |
| blue        | `#7dbae3` | 関数 / リンク / カーソル    |
| magenta     | `#d398c9` | キーワード / 演算子          |
| cyan        | `#80bdc6` | 型 / 定数                   |
| purple      | `#aa96d5` | プロパティ / 見出し          |

シンタックス色は CIE Lab で **L\*≈70-73** の範囲に揃え、知覚明度を統一しています。

## インストール

### Ghostty

```bash
cp dist/ghostty/Zenyoi ~/.config/ghostty/themes/Zenyoi
```

`~/.config/ghostty/config` に追記:

```
theme = Zenyoi
```

### iTerm2

1. `Preferences` → `Profiles` → `Colors`
2. `Color Presets...` → `Import...` から `dist/iterm2/Zenyoi.itermcolors` を選択
3. `Color Presets...` で `Zenyoi` を選択

### Zed

```bash
mkdir -p ~/.config/zed/themes
cp dist/zed/zenyoi.json ~/.config/zed/themes/
```

Zed を再起動後、コマンドパレットから `theme selector: toggle` で `Zenyoi` を選択。

## ビルド

```bash
deno task build
```

`src/palette.json` を編集して再実行すると、すべてのターゲットの生成物が更新されます。

## ライセンス

[MIT](LICENSE)

## Acknowledgments

以下のテーマからインスピレーションを得ています。

- In Ghostty themes: [iTerm2-Color-Schemes](https://github.com/mbadolato/iTerm2-Color-Schemes)
  - Zenwritten Dark
  - Aizen Dark
- [Zenith](https://github.com/bkuzmanoski/vscode-theme-zenith)
