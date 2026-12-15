import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCsv } from '../src/lib/csv/parse';
import {
  buildCleanCsv,
  buildReportCsv,
  processApplicationsCsv,
  type ProcessResult,
} from '../src/lib/applications/process';

const sample = readFileSync(
  new URL('../src/demos/csv-checker/sample-applications.csv', import.meta.url),
  'utf-8',
);

function run(text: string): ProcessResult {
  const result = processApplicationsCsv(text);
  if (!result.ok) throw new Error(result.message);
  return result;
}

const row = (result: ProcessResult, rowNumber: number) => {
  const found = result.rows.find((r) => r.rowNumber === rowNumber);
  if (!found) throw new Error(`row ${rowNumber} not found`);
  return found;
};

describe('同梱サンプル CSV', () => {
  const result = run(sample);

  it('入力件数と分類件数が一致する', () => {
    const { total, valid, duplicate, error } = result.counts;
    expect(total).toBe(19);
    expect(valid + duplicate + error).toBe(total);
    expect(result.counts).toMatchObject({ valid: 10, duplicate: 3, error: 6 });
    expect(result.skippedBlankRows).toEqual([13]);
  });

  it('不正な行を理由つきで分類する', () => {
    const errors = result.rows.filter((r) => r.status === 'error');
    expect(errors.map((r) => r.rowNumber)).toEqual([8, 9, 10, 11, 15, 18]);
    expect(row(result, 8).errors).toEqual(['メールアドレスが空です']);
    expect(row(result, 9).errors[0]).toMatch(/形式が正しくありません/);
    expect(row(result, 10).errors[0]).toMatch(/上級講座.*定義されていません/);
    expect(row(result, 11).errors[0]).toMatch(/存在しない日付/);
    expect(row(result, 15).errors[0]).toMatch(/範囲/);
    expect(row(result, 18).errors[0]).toMatch(/列の数が見出しと一致しません（見出し 9 列／この行 8 列）/);
  });

  it('重複を検出し、申込日時が最も早い行を残す', () => {
    const dups = result.rows.filter((r) => r.status === 'duplicate');
    expect(dups.map((r) => [r.rowNumber, r.duplicateOf])).toEqual([
      [6, 2],
      [14, 7],
      [19, 7],
    ]);
    expect(row(result, 6).duplicateReasons).toEqual([
      'メールアドレスが 2行目（A-0001） と一致',
      '電話番号が 2行目（A-0001） と一致',
      '申込日時が最も早い 2行目（A-0001） を残します',
    ]);
    expect(row(result, 19).duplicateReasons).toContain('申込IDが 7行目（A-0006） と一致');
    expect(row(result, 14).duplicateReasons).toContain(
      '電話番号が 7行目（A-0006）、19行目（A-0006） と一致',
    );
  });

  it('コースが違えば同じ人でも重複にしない', () => {
    expect(row(result, 12).status).toBe('valid');
  });

  it('同名の申込は除外せず警告する', () => {
    expect(row(result, 3).status).toBe('valid');
    expect(row(result, 17).status).toBe('valid');
    expect(row(result, 3).warnings.join()).toMatch(/同名.*17行目/);
    expect(row(result, 17).warnings.join()).toMatch(/同名.*3行目/);
  });

  it('整形前後の差分を記録する', () => {
    const changes = Object.fromEntries(row(result, 3).changes.map((c) => [c.field, [c.before, c.after]]));
    expect(changes).toEqual({
      appliedAt: ['2026/11/02 10:40', '2026-11-02 10:40'],
      name: ['試験　花子', '試験 花子'],
      kana: ['しけん はなこ', 'シケン ハナコ'],
      email: ['Hanako.Shiken@Example.com', 'hanako.shiken@example.com'],
      phone: ['０９０－００００－０００２', '09000000002'],
      people: ['２名', '2'],
    });
    expect(row(result, 2).changes).toEqual([
      { field: 'appliedAt', label: '申込日時', before: '2026/11/02 09:15', after: '2026-11-02 09:15' },
      { field: 'phone', label: '電話番号', before: '090-0000-0001', after: '09000000001' },
    ]);
  });

  it('コース別・日別に集計する', () => {
    expect(result.byCourse).toEqual([
      { course: '入門講座', applications: 4, people: 5 },
      { course: '応用講座', applications: 4, people: 7 },
      { course: '個別相談会', applications: 2, people: 2 },
    ]);
    const total = result.byDate.reduce((s, d) => s + d.applications, 0);
    expect(total).toBe(result.counts.valid);
    expect(result.byDate[0]).toEqual({ date: '2026-11-02', applications: 2 });
  });

  it('整形済み CSV は有効な行だけを期待どおりに出力する', () => {
    const csv = buildCleanCsv(result);
    expect(csv.startsWith('﻿')).toBe(true);
    const records = parseCsv(csv);
    expect(records[0]).toEqual([
      '申込ID',
      '申込日時',
      '氏名',
      'フリガナ',
      'メールアドレス',
      '電話番号',
      '参加コース',
      '参加人数',
      '備考',
    ]);
    expect(records).toHaveLength(1 + 10);
    expect(records[2]).toEqual([
      'A-0002',
      '2026-11-02 10:40',
      '試験 花子',
      'シケン ハナコ',
      'hanako.shiken@example.com',
      '09000000002',
      '応用講座',
      '2',
      '駐車場の利用を希望します。台数は"1台"です',
    ]);
    expect(records[4][8]).toBe('相談内容：\n・申込書の様式について\n・当日の持ち物について');
    // 数式として解釈されうる備考は無害化して出力する
    expect(records.find((r) => r[0] === 'A-0014')?.[8]).toBe('\'=HYPERLINK("http://example.com")');
  });

  it('判定結果 CSV は全行を出力する', () => {
    const records = parseCsv(buildReportCsv(result));
    expect(records).toHaveLength(1 + result.counts.total);
    expect(records[1].slice(0, 2)).toEqual(['2', '有効']);
    const r8 = records.find((r) => r[0] === '8');
    expect(r8?.[1]).toBe('エラー');
    expect(r8?.[2]).toBe('メールアドレスが空です');
  });
});

describe('入力形式のゆれ・異常', () => {
  it('見出しの別名や列順の違いを受け付ける', () => {
    const csv = 'メール,コース,人数,ID,日時,お名前\nA@EXAMPLE.COM,入門,1,x-1,2026/1/5,見本 太郎\n';
    const result = run(csv);
    expect(result.counts.valid).toBe(1);
    expect(result.rows[0].values).toMatchObject({
      id: 'X-1',
      email: 'a@example.com',
      course: '入門講座',
      appliedAt: '2026-01-05',
      phone: '',
    });
  });

  it('使わない見出しを報告する', () => {
    const csv = '申込ID,申込日時,氏名,メールアドレス,参加コース,参加人数,担当者\nA,2026/1/1,見本,a@example.com,入門,1,x\n';
    expect(run(csv).ignoredHeaders).toEqual(['担当者']);
  });

  it('必須の見出しがない場合は処理しない', () => {
    const result = processApplicationsCsv('氏名,メールアドレス\n見本,a@example.com\n');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toMatch(/申込ID、申込日時、参加コース、参加人数/);
  });

  it('空のファイル・壊れた CSV はメッセージを返す', () => {
    expect(processApplicationsCsv('')).toEqual({ ok: false, message: 'CSV にデータがありません。' });
    const broken = processApplicationsCsv('申込ID,氏名\n"A-1,見本\n');
    expect(broken.ok).toBe(false);
  });

  it('同時刻の重複は上の行を残す', () => {
    const csv = [
      '申込ID,申込日時,氏名,メールアドレス,参加コース,参加人数',
      'B-2,2026/1/1 10:00,見本,a@example.com,入門,1',
      'B-1,2026/1/1 10:00,見本,a@example.com,入門,1',
    ].join('\n');
    const result = run(csv);
    expect(result.rows.map((r) => r.status)).toEqual(['valid', 'duplicate']);
    expect(result.rows[1].duplicateOf).toBe(2);
  });

  it('連鎖する一致（A と B がメール、B と C が電話）を1つのグループにまとめる', () => {
    const csv = [
      '申込ID,申込日時,氏名,メールアドレス,電話番号,参加コース,参加人数',
      'C-1,2026/1/1 09:00,見本 一,a@example.com,09000000001,入門,1',
      'C-2,2026/1/1 10:00,見本 二,a@example.com,09000000002,入門,1',
      'C-3,2026/1/1 11:00,見本 三,c@example.com,09000000002,入門,1',
    ].join('\n');
    const result = run(csv);
    expect(result.rows.map((r) => [r.status, r.duplicateOf])).toEqual([
      ['valid', undefined],
      ['duplicate', 2],
      ['duplicate', 2],
    ]);
  });
});

describe('整形不要な行', () => {
  it('すでに整った行は整形の記録が空になる', () => {
    const result = run(sample);
    expect(row(result, 12).changes).toEqual([]);
    expect(result.counts.changedRows).toBe(result.counts.total - 1);
  });
});
