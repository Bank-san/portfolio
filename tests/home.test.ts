import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FEATURED, ROMHACK_TOPICS } from '../src/data/home';

const work = (id: string) => readFileSync(new URL(`../src/content/works/${id}.md`, import.meta.url), 'utf8');

describe('トップの代表作', () => {
  it('ハックロムの専用ツールとおうちOSの2本を、同じ項目で並べる', () => {
    expect(FEATURED.map((f) => f.work)).toEqual(['gbc-romhack-toolchain', 'ouchi-os']);
    for (const f of FEATURED) {
      expect(f.title).not.toBe('');
      expect(f.brief.length).toBeGreaterThan(0);
      expect(f.explainTitle).not.toBe('');
      expect(f.explainBody).not.toBe('');
      expect(f.link.key.split('#')[0]).toBe(f.work);
    }
  });

  it('受付システムは代表作に入れない（一覧と詳細ページには残す）', () => {
    expect(FEATURED.some((f) => f.work === 'reception-checkin-system')).toBe(false);
    const reception = work('reception-checkin-system');
    expect(reception).not.toMatch(/^draft: true$/m);
    expect(reception).not.toMatch(/^placeholder: true$/m);
  });

  it('おうちOS の説明は、作品ページと同じ架空の例（親子丼の日）を使う', () => {
    const ouchi = FEATURED.find((f) => f.work === 'ouchi-os');
    expect(ouchi?.explainTitle).toContain('架空の例');
    expect(work('ouchi-os')).toMatch(/親子丼/);
    expect(ouchi?.explainBody).toMatch(/卵/);
    expect(ouchi?.explainBody).toMatch(/キッチンペーパー/);
  });

  it('差分パッチは「まとめる」と書き、このサイトで配布しているように読める表現を使わない', () => {
    const text = [...FEATURED.map((f) => f.explainBody), ...ROMHACK_TOPICS.map((t) => t.body)].join('\n');
    expect(text).not.toMatch(/配布/);
    expect(work('gbc-romhack-toolchain')).not.toMatch(/配布するのは|配布はパッチ/);
  });

  it('ハックロムの掘り下げは、作品ページの節へのリンクだけで作る', () => {
    expect(ROMHACK_TOPICS.length).toBeGreaterThan(0);
    for (const t of ROMHACK_TOPICS) expect(t.link.key).toMatch(/^gbc-romhack-toolchain#/);
  });
});

describe('おうちOS の紹介', () => {
  const md = work('ouchi-os');

  it('詳細ページを作り、「詳細は準備中」の表示をしない', () => {
    expect(md).not.toMatch(/^placeholder: true$/m);
    expect(md).not.toMatch(/準備中/);
  });

  it('親子丼の場面は架空の利用例として示し、家事のやり取りとホーム画面の工夫を載せる', () => {
    expect(md).toMatch(/- title: 献立を考える人と、買い物に行く人が違う日も。\n\s+body: たとえば、夕飯に親子丼を作る日。[^\n]*\n\s+example: true/);
    expect(md).toMatch(/「やる」と「今日は難しい」/);
    expect(md).toMatch(/「ありがとう」/);
    expect(md).toMatch(/時間帯に応じてホーム画面の表示順を変え/);
  });

  it('原稿の区切り以降（別案・内部メモ）や編集用のラベルを載せない', () => {
    expect(md).not.toMatch(/別案|おすすめ|紹介文案|代表作欄|作品詳細の冒頭|紹介する欄|原稿/);
  });

  it('中身のない節は出さない設定で、URL・リポジトリ・メールアドレスなどを含まない', () => {
    expect(md).toMatch(/^hideEmptySections: true$/m);
    expect(md).not.toMatch(/https?:|github|@|^source:|^demo:|^verification:|^aiUsage:|^useCases:/im);
  });
});
