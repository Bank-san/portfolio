/**
 * RFC 4180 に沿った CSV パーサー。
 * - ダブルクォートで囲んだセル内のカンマ・改行・"" (エスケープされた引用符) を扱う
 * - 改行は CRLF / LF / CR のいずれも受け付ける
 * - 先頭の BOM は取り除く
 * - 末尾の改行のみの行は無視する
 * - 引用符で始まらないセルの途中にある " は文字として扱う（表計算ソフトと同じ挙動）
 */

export class CsvParseError extends Error {
  /** 問題が見つかった物理行（1 始まり） */
  readonly line: number;

  constructor(message: string, line: number) {
    super(message);
    this.name = 'CsvParseError';
    this.line = line;
  }
}

export function parseCsv(input: string): string[][] {
  const text = input.charCodeAt(0) === 0xfeff ? input.slice(1) : input;
  const records: string[][] = [];
  let record: string[] = [];
  let cell = '';
  let inQuotes = false;
  let cellWasQuoted = false;
  let line = 1;
  let quoteStartLine = 1;
  let i = 0;

  const endCell = () => {
    record.push(cell);
    cell = '';
    cellWasQuoted = false;
  };
  const endRecord = () => {
    endCell();
    records.push(record);
    record = [];
  };

  while (i < text.length) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      if (ch === '\r' || ch === '\n') {
        // セル内の改行は LF に統一して保持する
        if (ch === '\r' && text[i + 1] === '\n') i += 1;
        cell += '\n';
        line += 1;
        i += 1;
        continue;
      }
      cell += ch;
      i += 1;
      continue;
    }

    if (ch === '"') {
      if (cell.length === 0 && !cellWasQuoted) {
        inQuotes = true;
        cellWasQuoted = true;
        quoteStartLine = line;
        i += 1;
        continue;
      }
      // 引用符で始まらないセルの途中にある " は、表計算ソフトと同様に文字として扱う
      cell += ch;
      i += 1;
      continue;
    }
    if (cellWasQuoted && ch !== ',' && ch !== '\r' && ch !== '\n') {
      throw new CsvParseError(
        `${line}行目: 引用符で囲んだセルの後ろに余分な文字があります。`,
        line,
      );
    }
    if (ch === ',') {
      endCell();
      i += 1;
      continue;
    }
    if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      endRecord();
      line += 1;
      i += 1;
      continue;
    }
    cell += ch;
    i += 1;
  }

  if (inQuotes) {
    throw new CsvParseError(
      `${quoteStartLine}行目: 引用符（"）が閉じられていません。`,
      quoteStartLine,
    );
  }

  // 最終行に改行がない場合の残りを確定する（末尾が改行で終わる場合は何もしない）
  if (cell.length > 0 || record.length > 0 || cellWasQuoted) {
    endRecord();
  }

  return records;
}

/** すべてのセルが空（空白のみを含む）の行かどうか */
export function isBlankRecord(record: readonly string[]): boolean {
  return record.every((cell) => cell.trim() === '');
}
