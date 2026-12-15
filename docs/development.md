# 開発メモ

## 必要なもの

- Node.js 24（`.nvmrc` と `package.json` の `volta` で指定）

## よく使うコマンド

| コマンド | 内容 |
| --- | --- |
| `npm ci` | 依存パッケージのインストール |
| `npm run dev` | 開発サーバー（http://localhost:4321/portfolio/） |
| `npm test` | 単体テスト（Vitest） |
| `npm run check` | 型チェック（astro check） |
| `npm run build` | `dist/` に静的サイトを生成 |
| `npm run preview` | 生成したサイトの確認 |

## 制作実績を追加する

1. `src/content/works/_template.md` をコピーし、`src/content/works/英小文字-ハイフン.md` として保存する（ファイル名が URL になる）。
2. 項目を埋める。確認できていない内容は空欄のままにすると「準備中」と表示される。
3. 公開してよい状態になったら `draft: false` にする。
4. `npm run build` が通ることを確認する。

項目の定義は `src/content.config.ts` にある。

### 区分（kind）

| kind | 表示 | 扱い |
| --- | --- | --- |
| `personal` | 個人制作 | 自分で作ったもの。カードと詳細ページを作る |
| `independent-demo` | 再制作デモ | 業務経験を一般化し、架空データと新規コードで作り直したもの |
| `work` | 業務で関与 | 中身は書かず、関わったことを `summary` に一文だけ書く。詳細ページは作らない |

- 中身をまだ書けない作品は `placeholder: true` にすると、詳細ページを作らず「準備中」の枠だけ表示する。
- `summary` は「何を作ったか」、`why` は「なぜ作ったか」。カードと詳細ページの先頭に出る。
- `challenges` は「技術的な難所・工夫」。詳細ページに表示される。
- ソースを公開しないときは `source` を空にし、`sourceNote` に理由（非公開リポジトリ など）を書く。

## 掲載ルール

- 個人情報（実名・メールアドレス・住所・所属先・顔写真など）は載せない。
- 本人が確認していない成果・数値を事実として書かない。
- 所属先のコード・データ・ロゴ、権利上問題のある素材は使わない。業務経験をもとにする場合は、一般化した課題・架空データ・新規コードによる独立デモとし、そのことを明記する。

## 公開

`main` ブランチへの push で GitHub Actions がテスト・ビルドし、GitHub Pages（https://bank-san.github.io/portfolio/）へ公開する。プルリクエストではテストとビルドのみ実行する。

## ディレクトリ構成

```
src/
  pages/          画面（URL と対応）
  layouts/        共通レイアウト
  components/     共通部品
  content/works/  制作実績（Markdown）
  demos/          操作できるデモの画面処理とサンプルデータ
  lib/            デモの処理ロジック（CSV の読み書き、整形・照合・集計）
tests/            単体テスト
```
