import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
describe('トップ B案の入口', () => {
  it('短い紹介から4つの既存ページへ行全体で案内する', () => {
    for (const href of ['/works/', '/capabilities/', '/journal/gbc-romhack/', '/design/']) expect(page).toContain(href);
    expect(page).toContain('<a class="home-row" href={withBase(item.href)}>');
    expect(page).toContain('Webアプリやブラウザ拡張を作っています。');
    expect(page).toContain('趣味でゲームボーイのソフトを解析して、マップを書き換えるツールも作りました。');
  });
  it('作品数と章数を公開データから数える', () => {
    expect(page).toContain('await getPublishedWorks()');
    expect(page).toContain('works.length');
    expect(page).toContain('chapters.length');
    expect(page).toContain('entry.data.chapter > 0');
    expect(page).not.toMatch(/11件|全6章/);
  });
  it('小さな実ドットアイコンを使い、代表作の切替・重複紹介・大型チップを外す', () => {
    expect(page).not.toMatch(/FEATURED|top-view|BootCartridge|PoweredSprite|PixelSprite|home-motion|<details/);
    expect((page.match(/class="home-icon"/g) ?? []).length).toBe(4);
    expect(page).not.toMatch(/\.png|\.jpg|\.webp/);
  });
});
