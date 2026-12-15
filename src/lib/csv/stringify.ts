export interface StringifyOptions {
  /** 先頭に UTF-8 の BOM を付ける（Excel で文字化けさせないため）。既定: true */
  bom?: boolean;
  /** 改行コード。既定: CRLF（RFC 4180 / Excel 互換） */
  eol?: '\r\n' | '\n';
  /**
   * 表計算ソフトで数式として解釈されうるセル（= + - @ タブ CR で始まる）の先頭に ' を付ける。
   * CSV インジェクション対策。既定: true
   */
  guardFormula?: boolean;
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export function escapeCell(value: string, guardFormula = true): string {
  const safe = guardFormula && FORMULA_PREFIX.test(value) ? `'${value}` : value;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function stringifyCsv(
  rows: readonly (readonly string[])[],
  options: StringifyOptions = {},
): string {
  const { bom = true, eol = '\r\n', guardFormula = true } = options;
  const body = rows
    .map((row) => row.map((cell) => escapeCell(cell, guardFormula)).join(','))
    .join(eol);
  return (bom ? '﻿' : '') + body + (rows.length > 0 ? eol : '');
}
