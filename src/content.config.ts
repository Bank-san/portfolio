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
    /** 一覧カードに出す1〜2文の説明 */
    summary: z.string(),
    /** 実績の種類。independent-demo は「業務経験を一般化した独立デモ」 */
    kind: z.enum(['independent-demo', 'personal', 'work']),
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
    verification: z.array(z.string()).default([]),
    useCases: z.array(z.string()).default([]),
    aiUsage: z.string().nullish(),
    demo: z.string().nullish(),
    source: z.url().nullish(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { works };
