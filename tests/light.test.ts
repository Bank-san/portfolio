import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
const css = readFileSync(new URL('../src/styles/light.css', import.meta.url), 'utf8');
const block = css.slice(0, css.indexOf('}'));
const colors = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1],m[2]]));
function luminance(hex: string) {
  return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
}
it.each([['text','bg'],['text-muted','bg'],['text-faint','bg'],['accent','bg'],['accent-strong','surface']])('昼の配色 %s / %s の文字は4.5:1以上', (fg,bg) => {
  const values=[luminance(colors[fg]),luminance(colors[bg])].sort((a,b)=>b-a);
  expect((values[0]+.05)/(values[1]+.05)).toBeGreaterThanOrEqual(4.5);
});
