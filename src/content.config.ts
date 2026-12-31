import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 制作実績。src/content/works/ に Markdown を1ファイル追加すると一覧と詳細ページに反映される。
 * ファイル名が URL になる（例: csv-application-checker.md → /works/csv-application-checker/）。
 * 先頭が _ のファイル（テンプレート）は読み込まない。
 */
const works = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/works' }),
  schema: z.object({
    title: z.string(),
    /** 短い名前（できることページのリンク、一覧の目次、パンくずに使う）。省略時は title */
    shortTitle: z.string().nullish(),
    /** 「何を作ったか」。一覧カードと詳細ページの先頭に出す1〜2文 */
    summary: z.string(),
    /** 「なぜ作ったか」。summary の次に出す短い1文 */
    why: z.string().nullish(),
    /**
     * 実績の種類。
     * - personal: 個人の制作物
     * - independent-demo: 業務経験を一般化して作り直した再制作デモ（架空データ・新規コード）
     * - work: 業務で関わったもの。中身は載せず「関わったこと」だけを一文で書く（詳細ページは作らない）
     */
    kind: z.enum(['independent-demo', 'personal', 'work']),
    /** 進み具合（例: 公開中、開発中、公開版を準備中）。カードと詳細ページに表示する */
    status: z.string().nullish(),
    /**
     * 枠だけの掲載。true のときは詳細ページを作らず、カードを「準備中」の見た目で表示する。
     * 中身がまだ確認できていない作品に使う
     */
    placeholder: z.boolean().default(false),
    /** 実績の性質についての注記（架空データである等）。一覧・詳細の両方に表示する */
    notice: z.string().nullish(),
    publishedAt: z.coerce.date(),
    /** 一覧での並び順（小さいほど上） */
    order: z.number().default(100),
    /** 区分別の並びとは別に、既存の目次番号を保って末尾に追加するか */
    appendToIndex: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    tech: z.array(z.string()).default([]),
    /**
     * 詳細ページの先頭の「使う場面」。example: true の場面には「架空の利用例」と明記する。
     * steps を書くと文字と罫線の流れ図を添える（stepsLabel は読み上げ用の図の名前）
     */
    scenes: z
      .array(
        z.object({
          title: z.string(),
          body: z.string(),
          example: z.boolean().default(false),
          steps: z.array(z.string()).default([]),
          stepsLabel: z.string().nullish(),
        }),
      )
      .default([]),
    /** true のとき、中身のない節を「準備中」も含めて表示しない（概要と一部の節だけ確認できている作品向け） */
    hideEmptySections: z.boolean().default(false),
    /** 詳細ページの各項目。未確認の内容は書かず、空欄にすると「準備中」と表示される */
    problem: z.string().nullish(),
    solution: z.string().nullish(),
    role: z.string().nullish(),
    features: z.array(z.string()).default([]),
    /** 技術的な難所・工夫 */
    challenges: z.array(z.string()).default([]),
    verification: z.array(z.string()).default([]),
    useCases: z.array(z.string()).default([]),
    aiUsage: z.string().nullish(),
    /**
     * 詳細ページの冒頭に出す要点。下の各節に書いた内容を短く言い換えたものだけを書く（新しい事実は足さない）。
     * - idea: 工夫を1行で。ideaIn はその根拠が書いてある節（既定は「技術的な難所・工夫」）
     * - check: 確認の方法を1行で。checkIn はその根拠が書いてある節（既定は「確認・テスト」）
     */
    glance: z
      .object({
        idea: z.string().nullish(),
        ideaIn: z.enum(['challenges', 'features', 'solution']).default('challenges'),
        check: z.string().nullish(),
        checkIn: z.enum(['verification', 'challenges', 'features']).default('verification'),
      })
      .nullish(),
    /** 詳細ページの冒頭に添える説明図（文字と罫線だけで描く。画像は使わない） */
    figure: z.enum(['qr-repeat']).nullish(),
    /** 実機調査写真。公開用に処理したローカル画像のみを指定する */
    photos: z.array(z.object({
      src: z.string().regex(/^\/works\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      alt: z.string().min(1),
      caption: z.string().min(1),
    })).optional(),
    /** 独自に制作した技術説明図。ゲーム画面・素材などの転載は不可 */
    diagrams: z.array(z.object({
      src: z.string().regex(/^\/works\/[a-z0-9-]+\/[a-z0-9-]+\.webp$/),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      alt: z.string().min(1),
      caption: z.string().min(1),
    })).optional(),
    demo: z.string().nullish(),
    source: z.url().nullish(),
    /**
     * source を一般の閲覧者に公開してよいか。true のときだけリンクを出す（既定は false＝リンクを出さない）。
     * 非公開リポジトリは URL を残したまま false にしておき、公開を承認したら true に切り替える。
     * ビルド後に scripts/check-private-sources.mjs が、false の URL が生成サイトに含まれていないかを検査する
     */
    sourcePublic: z.boolean().default(false),
    /** ソースを公開していないときの説明（例: 非公開リポジトリ、未定） */
    sourceNote: z.string().nullish(),
    draft: z.boolean().default(false),
  }),
});

/**
 * 開発記（特集）の章。src/content/journal/<シリーズID>/ に Markdown を1ファイル足すと、目次と前後の移動に加わる。
 * 日付・経緯・結果は開発記録で確かめられたものだけを書く。図は説明のための概念図に限る（ゲームの画面や素材は使わない）
 */
const journal = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/journal' }),
  schema: z.object({
    series: z.string(),
    /** 0 は序章。章番号の順に並ぶ */
    chapter: z.number().int().min(0),
    title: z.string(),
    /** 目次と章の頭に出す時期の表記（例: 2026年8月18日〜24日） */
    when: z.string().nullish(),
    /** この章で使った道具。kind: own = 自作 / ready = 既製 / review = 人の確認 */
    tools: z
      .array(
        z.object({
          name: z.string(),
          kind: z.enum(['own', 'ready', 'review']),
          /** 「使ってきた道具」の索引に添える短い用途（開発者でなくても分かる言葉で） */
          use: z.string(),
        }),
      )
      .default([]),
    /** 章に添える概念図 */
    figure: z.enum(['save-flow', 'map-3x3', 'timing', 'edge', 'verify']).nullish(),
  }),
});

export const collections = { works, journal };
