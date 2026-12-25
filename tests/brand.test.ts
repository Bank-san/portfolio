import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SITE } from '../src/site';

const root = fileURLToPath(new URL('..', import.meta.url));

/** 指定フォルダ以下のテキストファイルを集める */
function collect(dir: string, exts: string[]): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return collect(path, exts);
    return exts.some((e) => name.endsWith(e)) ? [path] : [];
  });
}

describe('表示名', () => {
  it('サイト上の名前は半角ハイフンの Bank-san', () => {
    expect(SITE.name).toBe('Bank-san');
    expect(SITE.title.startsWith(`${SITE.name} `)).toBe(true);
    expect(SITE.description.startsWith(`${SITE.name} `)).toBe(true);
  });

  it('ページや部品に古い表記「Bank」（-san なし）や全角ハイフン等の表記ゆれを書いていない', () => {
    const files = collect(join(root, 'src'), ['.astro', '.ts', '.md', '.css']);
    const offenders = files.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => ({ line, at: `${file.slice(root.length)}:${i + 1}` }))
        // 「Bank」の直後が「-san」以外（URL の Bank-san/ は対象外になる）、または Bank と san の間がハイフン以外
        .filter(({ line }) => /\bBank\b(?!-san)/.test(line) || /Bank[‐‑–—―ー－\s_]san/i.test(line))
        .map(({ at }) => at),
    );
    expect(offenders).toEqual([]);
  });
});

describe('ロゴとファビコン', () => {
  // 採用したロゴ：金貨をくわえたワニ＋斜体の文字（明るい背景用・暗い背景用）と、ワニだけの記号
  const logos = ['bank-san-italic-on-light.svg', 'bank-san-italic-on-dark.svg', 'bank-san-croc.svg'].map((f) =>
    join(root, 'public/brand', f),
  );
  const favicon = join(root, 'public/favicon.svg');

  it('明るい背景用・暗い背景用のロゴとファビコンがある', () => {
    for (const file of [...logos, favicon]) expect(existsSync(file), file).toBe(true);
  });

  it('ロゴの部品は斜体のロゴを指し、以前のロゴや不採用の全身のワニを使わない', () => {
    const logo = readFileSync(join(root, 'src/components/BrandLogo.astro'), 'utf8');
    expect(logo).toContain('bank-san-italic-on-light.svg');
    expect(logo).toContain('bank-san-italic-on-dark.svg');
    expect(existsSync(join(root, 'public/brand/bank-san-on-light.svg'))).toBe(false);
    expect(existsSync(join(root, 'public/brand/bank-san-on-dark.svg'))).toBe(false);
  });

  it('SVG は外部の画像・フォント・スクリプトを読み込まない', () => {
    for (const file of [...logos, favicon]) {
      const svg = readFileSync(file, 'utf8');
      // xmlns 以外の URL、image 要素、script、外部 href を含まない
      expect(svg.replace(/xmlns="[^"]*"/g, ''), file).not.toMatch(/https?:|<image|<script|<style|@import|href="(?!#)/);
    }
  });

  it('ファビコンは背景付きで、明暗どちらのタブでも記号が埋もれない', () => {
    const svg = readFileSync(favicon, 'utf8');
    // 記号の下に濃紺の角丸の地と、暗いタブで輪郭が見える薄い縁がある
    expect(svg).toMatch(/<rect[^>]*fill="#06132c"[^>]*stroke="#ffffff"/);
  });

  it('ヘッダーのロゴ画像は代替テキストを空にし、リンク名で「Bank-san」を読ませる（二重に読まれない）', () => {
    const header = readFileSync(join(root, 'src/components/Header.astro'), 'utf8');
    expect(header).toContain('<BrandLogo alt=""');
    expect(header).toContain('aria-label={`${SITE.name} ポートフォリオ トップへ`}');
  });
});
