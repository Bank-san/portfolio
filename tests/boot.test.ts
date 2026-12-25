import { describe, expect, it } from 'vitest';
import { claimFirstBoot } from '../src/lib/boot';
describe('初回起動の保存', () => {
  it('初回だけ許可し、再訪と別タブ相当の次の呼出しを抑える', () => {
    const values = new Map<string,string>();
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string,value: string) => { values.set(key,value); } };
    expect(claimFirstBoot(storage)).toBe(true);
    expect(claimFirstBoot(storage)).toBe(false);
    expect([...values]).toEqual([['bank-san-boot-seen','true']]);
  });
  it.each(['read','write','ignored'])('%s の保存拒否は再生しない', (failure) => {
    const storage = { getItem: () => { if (failure === 'read') throw Error(); return null; }, setItem: () => { if (failure === 'write') throw Error(); } };
    expect(claimFirstBoot(storage)).toBe(false);
  });
});
