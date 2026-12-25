import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { JOURNALS } from '../src/data/journal';
import { SPRITES } from '../src/data/sprites';

const root = fileURLToPath(new URL('..', import.meta.url));
const worksDir = join(root, 'src/content/works');
const workIds = readdirSync(worksDir)
  .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
  .map((f) => f.replace(/\.md$/, ''));
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('開発記（ブログ形式の特集）', () => {
  for (const j of JOURNALS) {
    const dir = join(root, 'src/content/journal', j.id);
    const files = readdirSync(dir).filter((f) => f.endsWith('.md'));
    const chapters = files.map((f) => ({ file: f, text: readFileSync(join(dir, f), 'utf8') }));
    const all = chapters.map((c) => c.text).join('\n');

    it(`${j.id}: 関連する作品があり、作品とは別に数える（作品フォルダに置かない）`, () => {
      expect(workIds).toContain(j.work);
      expect(workIds).not.toContain(j.id);
    });

    it(`${j.id}: 章番号は 0（はじめに）から欠けずに並ぶ`, () => {
      const nums = chapters.map((c) => Number(/^chapter: (\d+)$/m.exec(c.text)?.[1])).sort((a, b) => a - b);
      expect(nums).toEqual(nums.map((_, i) => i));
    });

    it(`${j.id}: 章ごとに道具の種類と短い用途を書く`, () => {
      for (const c of chapters) {
        for (const line of c.text.split('\n').filter((l) => l.startsWith('  - { name:'))) {
          expect(line, c.file).toMatch(/kind: (own|ready|review), use: \S/);
        }
      }
    });

    it(`${j.id}: 内部のパス・履歴の識別子・非公開の資料名・リポジトリ名を含まない`, () => {
      const text = all + JSON.stringify(j);
      expect(text).not.toMatch(/\b[0-9a-f]{7,40}\b/);
      expect(text).not.toMatch(/(scripts|docs|tests|src)\/[\w./-]+/);
      expect(text).not.toMatch(/\/Users\/|~\/|[A-Z]:\\/);
      expect(text).not.toMatch(/dqm2-terry-remake|sources-private|ADR-\d|EXP-\d|CURRENT_STATUS|DECISIONS\.md/i);
      expect(text).not.toMatch(/https?:/);
    });

    it(`${j.id}: 取り下げた原稿の決め台詞や、本文の外から語る注記を使わない`, () => {
      expect(all).not.toMatch(/やっただけ|おもろい|親父|行けた。じゃあ|すべてを本人の手作業や回想として語るものではない|代表作には/);
      expect(all).not.toMatch(/<br\s*\/?>/);
    });

    it(`${j.id}: 非公式の個人制作であることと、AI の支援を受けたことを書く`, () => {
      const page = read('src/pages/journal/[series].astro');
      expect(page).toMatch(/非公式の個人制作/);
      expect(all + page).toMatch(/AI/);
      expect(j.description).toMatch(/非公式の個人制作/);
    });
  }
});

describe('作品のドット絵', () => {
  it('掲載している11作品すべてに、別々のドット絵を割り当てる', () => {
    expect(Object.keys(SPRITES).sort()).toEqual([...workIds].sort());
    const files = Object.values(SPRITES).map((s) => s.file);
    expect(new Set(files).size).toBe(files.length);
    for (const f of files) expect(existsSync(join(root, 'public/sprites', f)), f).toBe(true);
  });

  it('ヤドカリ（ハックロム）とハムスター（おうちOS）を一覧と詳細に残す', () => {
    expect(['gbc-romhack-toolchain', 'ouchi-os'].map((id) => SPRITES[id].animal)).toEqual(['ヤドカリ', 'ハムスター']);
    expect(read('src/components/WorkIndex.astro')).toContain('PixelSprite');
    expect(read('src/pages/works/[slug].astro')).toContain('PixelSprite');
  });

  it('ドット絵は 32×32 の PNG で、拡大は整数倍だけ', () => {
    for (const s of Object.values(SPRITES)) {
      const png = readFileSync(join(root, 'public/sprites', s.file));
      expect(png.readUInt32BE(16), s.file).toBe(32);
      expect(png.readUInt32BE(20), s.file).toBe(32);
    }
    const sprite = read('src/components/PixelSprite.astro');
    expect(sprite).toMatch(/scale\?: 1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8/);
  });
});

describe('デザインのページ', () => {
  const page = read('src/pages/design.astro');

  it('題名・アイデアと作画のクレジットを表示する', () => {
    expect(page).toContain("const title = '銀行員バージョンのGrokbot';");
    expect(page).toMatch(/<dt>イメージ・アイデア<\/dt>\s*<dd>Bank-san<\/dd>/);
    expect(page).toMatch(/<dt>作画<\/dt>/);
    expect(page).toContain('生成AI');
    expect(page).toContain('Bank-sanがイメージを伝え、生成AIが描いたものです。');
  });

  it('手描きや依頼制作と読める語、AI サービス名・指示文を書かない', () => {
    expect(page).not.toMatch(/\u624b\u63cf\u304d|\u63cf\u304d\u4e0b\u308d\u3057|\u4f9d\u983c|\u53d7\u6ce8|\u6848\u4ef6|\u30d7\u30ed\u30f3\u30d7\u30c8|ChatGPT|Midjourney|DALL|Gemini|Stable Diffusion|xAI|Claude/i);
  });

  it('作品（制作実績）の数に入れない', () => {
    expect(workIds).not.toContain('design');
    expect(workIds.length).toBe(11);
  });

  it('画像からメタデータ（撮影・編集情報や来歴情報）を取り除いている', () => {
    const jpg = readFileSync(join(root, 'public/design/grokbot-banker.jpg'));
    // APP1（Exif/XMP）〜APP15 とコメントの区切りがない
    for (let i = 2; i < jpg.length - 1; ) {
      expect(jpg[i]).toBe(0xff);
      const marker = jpg[i + 1];
      if (marker === 0xda) break;
      expect(marker >= 0xe1 && marker <= 0xef, `APP${marker - 0xe0}`).toBe(false);
      expect(marker).not.toBe(0xfe);
      i += 2 + jpg.readUInt16BE(i + 2);
    }
  });
});
