import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const init = layout.match(/<script is:inline>([\s\S]*?)<\/script>/)![1];
function initialize(value: string | null, blocked = false) {
  const dataset = { theme: 'dark' };
  const meta = { content: '#06132c' };
  // matchMedia は渡さない。OS の明暗に関係なく保存された明示選択だけが使われる。
  runInNewContext(init, {
    document: { documentElement: { dataset }, querySelector: () => meta },
    localStorage: { getItem: () => { if (blocked) throw new Error('denied'); return value; } },
  });
  return { theme: dataset.theme, color: meta.content };
}

describe('描画前のテーマ初期化', () => {
  it.each([null, 'system', 'os', '', 'unknown', 'LIGHT'])('%s は安全にダークを選ぶ', (value) => {
    expect(initialize(value)).toEqual({ theme: 'dark', color: '#06132c' });
  });
  it.each(['light', 'dark'])('明示選択 %s を復元する', (value) => {
    expect(initialize(value).theme).toBe(value);
  });
  it('保存へのアクセス拒否でも初期表示はダーク', () => {
    expect(initialize('light', true).theme).toBe('dark');
  });
  it('JS がなくても HTML のテーマはダーク', () => {
    expect(layout).toContain('<html lang="ja" data-theme="dark">');
    expect(layout).not.toContain('prefers-color-scheme');
  });
});
