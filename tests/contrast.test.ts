import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/** global.css の色の変数を、ライト（:root）とダーク（[data-theme='dark']）それぞれ読み取る */
const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [文字色, 背景色]。処理後に出る判定の表示（有効・重複・エラー）や、代表例のパネル上の文字を含める
const PAIRS: [string, string][] = [
  ['text', 'bg'],
  ['text-muted', 'bg'],
  ['text-faint', 'bg'],
  ['text-faint', 'bg-subtle'],
  ['text-muted', 'accent-soft'],
  ['accent', 'bg'],
  ['accent-strong', 'accent-soft'],
  ['accent-strong', 'surface'],
  ['on-accent', 'accent'],
  ['ok', 'ok-soft'],
  ['warn', 'warn-soft'],
  ['danger', 'danger-soft'],
  ['info', 'info-soft'],
  ['info', 'bg'],
  ['warn', 'bg'],
];

describe.each([
  ['ライト', tokens(':root')],
  ['ダーク', tokens(":root[data-theme='dark']")],
])('%s テーマの文字色のコントラスト', (_name, t) => {
  it.each(PAIRS)('%s / %s が 4.5:1 以上', (fg, bg) => {
    expect(t[fg], `--${fg}`).toBeDefined();
    expect(t[bg], `--${bg}`).toBeDefined();
    // 4.5 ちょうどに届かない値（例: 4.472）を丸めて合格にしない
    expect(ratio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

it('ライトの「有効」は以前の #1a7f37（淡い緑の地で 4.47:1）ではない', () => {
  const t = tokens(':root');
  expect(ratio('#1a7f37', t['ok-soft'])).toBeLessThan(4.5);
  expect(t.ok.toLowerCase()).toBe('#166c31');
});
