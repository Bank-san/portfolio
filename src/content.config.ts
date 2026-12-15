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
    tags: z.array(z.string()).default([]),
    tech: z.array(z.string()).default([]),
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
    demo: z.string().nullish(),
    source: z.url().nullish(),
    /** ソースを公開していないときの説明（例: 非公開リポジトリ、未定） */
    sourceNote: z.string().nullish(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { works };
