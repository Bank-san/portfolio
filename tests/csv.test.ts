import { describe, expect, it } from 'vitest';
import { CsvParseError, isBlankRecord, parseCsv } from '../src/lib/csv/parse';
import { escapeCell, stringifyCsv } from '../src/lib/csv/stringify';
import { decodeCsvBytes } from '../src/lib/csv/decode';

describe('parseCsv', () => {
  it('カンマ区切りの基本形を読み取る', () => {
    expect(parseCsv('a,b,c\n1,2,3\n')).toEqual([
      ['a', 'b', 'c'],
      ['1', '2', '3'],
    ]);
  });

  it('引用符内のカンマ・改行・エスケープされた引用符を扱う', () => {
    const csv = 'id,note\n1,"東京, 大阪"\n2,"1行目\n2行目"\n3,"台数は""1台"""\n';
    expect(parseCsv(csv)).toEqual([
      ['id', 'note'],
      ['1', '東京, 大阪'],
      ['2', '1行目\n2行目'],
      ['3', '台数は"1台"'],
    ]);
  });

  it('CRLF・BOM・最終行の改行なしを扱う', () => {
    expect(parseCsv('﻿a,b\r\n1,2')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('空欄と空行を保持する', () => {
    const records = parseCsv('a,b\n,\n\n1,\n');
    expect(records).toEqual([['a', 'b'], ['', ''], [''], ['1', '']]);
    expect(isBlankRecord(records[1])).toBe(true);
    expect(isBlankRecord(records[2])).toBe(true);
    expect(isBlankRecord(records[3])).toBe(false);
  });

  it('引用符で囲まれた空文字のセルを1列として数える', () => {
    expect(parseCsv('""')).toEqual([['']]);
    expect(parseCsv('a,""\n')).toEqual([['a', '']]);
  });

  it('閉じられていない引用符は行番号つきでエラーにする', () => {
    expect(() => parseCsv('a,b\n1,"abc\n2,3\n')).toThrow(CsvParseError);
    try {
      parseCsv('a,b\n1,"abc\n2,3\n');
    } catch (e) {
      expect((e as CsvParseError).line).toBe(2);
    }
  });

  it('引用符で始まらないセルの途中にある引用符は文字として扱う', () => {
    expect(parseCsv('a,b"c"\n')).toEqual([['a', 'b"c"']]);
  });

  it('引用符で囲んだセルの後ろに文字が続く場合はエラーにする', () => {
    expect(() => parseCsv('"a"b,c\n')).toThrow(/余分な文字/);
  });
});

describe('stringifyCsv', () => {
  it('必要なセルだけを引用符で囲む', () => {
    expect(escapeCell('abc')).toBe('abc');
    expect(escapeCell('a,b')).toBe('"a,b"');
    expect(escapeCell('a"b')).toBe('"a""b"');
    expect(escapeCell('a\nb')).toBe('"a\nb"');
  });

  it('数式として解釈されうるセルの先頭に \' を付ける', () => {
    expect(escapeCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(escapeCell('+81')).toBe("'+81");
    expect(escapeCell('@cmd')).toBe("'@cmd");
    expect(escapeCell('-1')).toBe("'-1");
    expect(escapeCell('=1', false)).toBe('=1');
    expect(escapeCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
  });

  it('BOM と CRLF を付けて出力し、parseCsv で元に戻せる', () => {
    const rows = [
      ['見出し', '備考'],
      ['1', 'カンマ, と "引用符"\nと改行'],
    ];
    const csv = stringifyCsv(rows);
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv.endsWith('\r\n')).toBe(true);
    expect(parseCsv(csv)).toEqual(rows);
  });

  it('BOM なし・LF も指定できる', () => {
    expect(stringifyCsv([['a', 'b']], { bom: false, eol: '\n' })).toBe('a,b\n');
  });
});

describe('decodeCsvBytes', () => {
  it('UTF-8 をそのまま読む', () => {
    const bytes = new TextEncoder().encode('氏名,メール\n見本,a@example.com\n');
    expect(decodeCsvBytes(bytes)).toEqual({
      text: '氏名,メール\n見本,a@example.com\n',
      encoding: 'utf-8',
    });
  });

  it('UTF-8 として不正なら Shift_JIS として読む', () => {
    // 「氏名」を Shift_JIS で表したバイト列
    const sjis = new Uint8Array([0x8e, 0x81, 0x96, 0xbc]);
    expect(decodeCsvBytes(sjis)).toEqual({ text: '氏名', encoding: 'shift_jis' });
  });
});
