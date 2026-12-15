import { describe, expect, it } from 'vitest';
import {
  hiraganaToKatakana,
  normalizeCourse,
  normalizeDateTime,
  normalizeEmail,
  normalizeId,
  normalizeKana,
  normalizeName,
  normalizeNote,
  normalizePeople,
  normalizePhone,
} from '../src/lib/applications/normalize';

describe('normalizeDateTime', () => {
  it.each([
    ['2026/11/2 9:05', '2026-11-02 09:05'],
    ['2026-11-02 09:05:30', '2026-11-02 09:05'],
    ['２０２６／１１／０２　９：０５', '2026-11-02 09:05'],
    ['2026.11.2', '2026-11-02'],
    ['2026年11月3日 18時20分', '2026-11-03 18:20'],
    ['2026年11月3日', '2026-11-03'],
    ['2028/2/29', '2028-02-29'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeDateTime(input)).toEqual({ value: expected });
  });

  it.each([
    ['', /空です/],
    ['11/2', /読み取れません/],
    ['2026/02/30', /存在しない日付/],
    ['2026/13/01', /存在しない日付/],
    ['2026/11/02 24:00', /時刻が不正/],
  ])('%s はエラー', (input, message) => {
    expect(normalizeDateTime(input).error).toMatch(message);
  });
});

describe('氏名・フリガナ', () => {
  it('全角スペースや連続した空白を半角スペース1つにする', () => {
    expect(normalizeName('  試験　　花子 ')).toEqual({ value: '試験 花子' });
    expect(normalizeName(' ').error).toMatch(/空です/);
  });

  it('ひらがな・半角カナを全角カタカナにそろえる', () => {
    expect(hiraganaToKatakana('しけん はなこ')).toBe('シケン ハナコ');
    expect(normalizeKana('ｶｸｳ ｲﾁﾛｳ')).toEqual({ value: 'カクウ イチロウ' });
    expect(normalizeKana('')).toEqual({ value: '' });
  });

  it('カタカナ以外が混じると警告する', () => {
    expect(normalizeKana('Mihon').warning).toMatch(/カタカナ以外/);
  });
});

describe('normalizeEmail', () => {
  it('全角・大文字・空白をそろえる', () => {
    expect(normalizeEmail(' Ｔａｒｏ@Example.COM ')).toEqual({ value: 'taro@example.com' });
  });

  it.each(['', 'taro', 'taro@example', 'ta ro@@example.com'])('%s はエラー', (input) => {
    expect(normalizeEmail(input).error).toBeDefined();
  });
});

describe('normalizePhone', () => {
  it.each([
    ['090-0000-0001', '09000000001'],
    ['０９０－００００－０００２', '09000000002'],
    ['(03) 0000-0003', '0300000003'],
    ['+81 90-0000-0017', '09000000017'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePhone(input)).toEqual({ value: expected });
  });

  it('空欄は許可する', () => {
    expect(normalizePhone('')).toEqual({ value: '' });
  });

  it('桁数がおかしい場合は警告する（除外はしない）', () => {
    const result = normalizePhone('090-0000-18');
    expect(result.value).toBe('090000018');
    expect(result.warning).toMatch(/桁数/);
    expect(result.error).toBeUndefined();
  });
});

describe('normalizeCourse', () => {
  it('表記ゆれを正式名にそろえる', () => {
    expect(normalizeCourse('入門').value).toBe('入門講座');
    expect(normalizeCourse(' 個別 相談 ').value).toBe('個別相談会');
    expect(normalizeCourse('応用講座').value).toBe('応用講座');
  });

  it('定義にないコースはエラー', () => {
    expect(normalizeCourse('上級講座').error).toMatch(/定義されていません/);
    expect(normalizeCourse('').error).toMatch(/空です/);
  });
});

describe('normalizePeople', () => {
  it.each([
    ['1', '1'],
    ['２名', '2'],
    ['3人', '3'],
    [' 04 ', '4'],
  ])('%s → %s', (input, expected) => {
    expect(normalizePeople(input)).toEqual({ value: expected });
  });

  it.each([
    ['', /空です/],
    ['0', /範囲/],
    ['11', /範囲/],
    ['二名', /数値ではありません/],
    ['1.5', /数値ではありません/],
  ])('%s はエラー', (input, message) => {
    expect(normalizePeople(input).error).toMatch(message);
  });
});

describe('その他', () => {
  it('申込IDは全角を半角・大文字にそろえる', () => {
    expect(normalizeId(' ａ－０００１ ')).toEqual({ value: 'A-0001' });
  });

  it('備考は前後の空白だけを取り除く', () => {
    expect(normalizeNote('  ①　メモ  ')).toEqual({ value: '①　メモ' });
  });
});
