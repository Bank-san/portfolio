import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const work = (id: string) => readFileSync(new URL(`../src/content/works/${id}.md`, import.meta.url), 'utf8');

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
