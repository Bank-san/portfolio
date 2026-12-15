import { CsvParseError, isBlankRecord, parseCsv } from '../csv/parse';
import { stringifyCsv } from '../csv/stringify';
import { COURSES, FIELDS, type FieldKey } from './schema';
import {
  nameKey,
  nfkc,
  normalizeCourse,
  normalizeDateTime,
  normalizeEmail,
  normalizeId,
  normalizeKana,
  normalizeName,
  normalizeNote,
  normalizePeople,
  normalizePhone,
  type FieldResult,
} from './normalize';

export type RowStatus = 'valid' | 'duplicate' | 'error';

export const STATUS_LABEL: Readonly<Record<RowStatus, string>> = {
  valid: '有効',
  duplicate: '重複',
  error: 'エラー',
};

export interface CellChange {
  field: FieldKey;
  label: string;
  before: string;
  after: string;
}

export interface ProcessedRow {
  /** 表計算ソフトでの行番号（見出し行が1） */
  rowNumber: number;
  status: RowStatus;
  /** 入力されたままの値 */
  original: Record<FieldKey, string>;
  /** 整形後の値 */
  values: Record<FieldKey, string>;
  changes: CellChange[];
  errors: string[];
  warnings: string[];
  /** 重複と判定した理由 */
  duplicateReasons: string[];
  /** 重複グループの代表（残す行）の行番号。代表自身・重複なしは undefined */
  duplicateOf?: number;
}

export interface CourseSummary {
  course: string;
  applications: number;
  people: number;
}

export interface DailySummary {
  date: string;
  applications: number;
}

export interface ProcessResult {
  ok: true;
  rows: ProcessedRow[];
  /** 空行として読み飛ばした行番号 */
  skippedBlankRows: number[];
  /** 入力 CSV にあったが使わなかった見出し */
  ignoredHeaders: string[];
  counts: { total: number; valid: number; duplicate: number; error: number; changedRows: number };
  byCourse: CourseSummary[];
  byDate: DailySummary[];
}

export interface ProcessFailure {
  ok: false;
  message: string;
}

const NORMALIZERS: Record<FieldKey, (raw: string) => FieldResult> = {
  id: normalizeId,
  appliedAt: normalizeDateTime,
  name: normalizeName,
  kana: normalizeKana,
  email: normalizeEmail,
  phone: normalizePhone,
  course: normalizeCourse,
  people: normalizePeople,
  note: normalizeNote,
};

const headerKey = (s: string) => nfkc(s).replace(/[\s　]/g, '').toLowerCase();

/** 入力 CSV の見出し行から、各項目が何列目にあるかを決める */
function mapHeaders(
  header: readonly string[],
): { columns: Partial<Record<FieldKey, number>>; ignored: string[] } | { error: string } {
  const columns: Partial<Record<FieldKey, number>> = {};
  const ignored: string[] = [];

  header.forEach((raw, index) => {
    const key = headerKey(raw);
    const field = FIELDS.find(
      (f) => headerKey(f.label) === key || f.aliases.some((a) => headerKey(a) === key),
    );
    if (!field || columns[field.key] !== undefined) {
      if (raw.trim() !== '') ignored.push(raw.trim());
      return;
    }
    columns[field.key] = index;
  });

  const missing = FIELDS.filter((f) => f.required && columns[f.key] === undefined);
  if (missing.length > 0) {
    return {
      error: `必須の見出しが見つかりません: ${missing.map((f) => f.label).join('、')}。1行目に見出しを入れてください。`,
    };
  }
  return { columns, ignored };
}

class UnionFind {
  private parent: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
  }
  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }
  union(a: number, b: number) {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent[rb] = ra;
  }
}

/** 同一申込とみなす条件。申込IDは全体で、メール・電話は同じコース内で一致を見る */
function duplicateKeys(row: ProcessedRow): { key: string; label: string }[] {
  const v = row.values;
  const keys = [{ key: `id|${v.id}`, label: '申込ID' }];
  keys.push({ key: `email|${v.course}|${v.email}`, label: 'メールアドレス' });
  if (v.phone !== '' && !row.warnings.some((w) => w.startsWith('電話番号'))) {
    keys.push({ key: `phone|${v.course}|${v.phone}`, label: '電話番号' });
  }
  return keys;
}

const describeRow = (row: ProcessedRow) => `${row.rowNumber}行目（${row.values.id}）`;

function markDuplicates(rows: ProcessedRow[]) {
  const candidates = rows.filter((r) => r.status === 'valid');
  const uf = new UnionFind(candidates.length);
  const owners = new Map<string, number[]>();

  candidates.forEach((row, i) => {
    for (const { key } of duplicateKeys(row)) {
      const list = owners.get(key);
      if (list) {
        uf.union(list[0], i);
        list.push(i);
      } else {
        owners.set(key, [i]);
      }
    }
  });

  const groups = new Map<number, number[]>();
  candidates.forEach((_, i) => {
    const root = uf.find(i);
    groups.set(root, [...(groups.get(root) ?? []), i]);
  });

  for (const members of groups.values()) {
    if (members.length < 2) continue;
    // 申込日時が最も早い行を残す。同時刻なら上の行を残す
    const keep = [...members].sort((a, b) => {
      const ra = candidates[a];
      const rb = candidates[b];
      return ra.values.appliedAt.localeCompare(rb.values.appliedAt) || ra.rowNumber - rb.rowNumber;
    })[0];
    const kept = candidates[keep];

    for (const i of members) {
      if (i === keep) continue;
      const row = candidates[i];
      row.status = 'duplicate';
      row.duplicateOf = kept.rowNumber;
      for (const { key, label } of duplicateKeys(row)) {
        const others = (owners.get(key) ?? []).filter((j) => j !== i).map((j) => candidates[j]);
        if (others.length > 0) {
          row.duplicateReasons.push(`${label}が ${others.map(describeRow).join('、')} と一致`);
        }
      }
      row.duplicateReasons.push(`申込日時が最も早い ${describeRow(kept)} を残します`);
    }
  }

  // 同名の申込は別人の可能性があるため自動では除外せず、確認を促す
  const byName = new Map<string, ProcessedRow[]>();
  for (const row of rows) {
    if (row.status !== 'valid') continue;
    const key = `${row.values.course}|${nameKey(row.values.name)}`;
    byName.set(key, [...(byName.get(key) ?? []), row]);
  }
  for (const list of byName.values()) {
    if (list.length < 2) continue;
    for (const row of list) {
      const others = list.filter((r) => r !== row).map(describeRow);
      row.warnings.push(
        `同じコースに同名の申込があります（${others.join('、')}）。別の方か確認してください`,
      );
    }
  }
}

function summarize(rows: ProcessedRow[]) {
  const valid = rows.filter((r) => r.status === 'valid');
  const byCourse: CourseSummary[] = COURSES.map((course) => {
    const list = valid.filter((r) => r.values.course === course);
    return {
      course,
      applications: list.length,
      people: list.reduce((sum, r) => sum + Number(r.values.people), 0),
    };
  });
  const dates = new Map<string, number>();
  for (const r of valid) {
    const date = r.values.appliedAt.slice(0, 10);
    dates.set(date, (dates.get(date) ?? 0) + 1);
  }
  const byDate = [...dates.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, applications]) => ({ date, applications }));
  return { byCourse, byDate };
}

export function processApplicationsCsv(text: string): ProcessResult | ProcessFailure {
  let records: string[][];
  try {
    records = parseCsv(text);
  } catch (e) {
    if (e instanceof CsvParseError) return { ok: false, message: e.message };
    throw e;
  }

  const headerIndex = records.findIndex((r) => !isBlankRecord(r));
  if (headerIndex === -1) return { ok: false, message: 'CSV にデータがありません。' };

  const header = records[headerIndex];
  const mapped = mapHeaders(header);
  if ('error' in mapped) return { ok: false, message: mapped.error };
  const { columns, ignored } = mapped;

  const rows: ProcessedRow[] = [];
  const skippedBlankRows: number[] = [];

  for (let r = headerIndex + 1; r < records.length; r += 1) {
    const record = records[r];
    const rowNumber = r + 1;
    if (isBlankRecord(record)) {
      skippedBlankRows.push(rowNumber);
      continue;
    }

    const original = {} as Record<FieldKey, string>;
    const values = {} as Record<FieldKey, string>;
    const row: ProcessedRow = {
      rowNumber,
      status: 'valid',
      original,
      values,
      changes: [],
      errors: [],
      warnings: [],
      duplicateReasons: [],
    };

    if (record.length !== header.length) {
      row.errors.push(
        `列の数が見出しと一致しません（見出し ${header.length} 列／この行 ${record.length} 列）。カンマや引用符の抜けを確認してください`,
      );
    }

    for (const field of FIELDS) {
      const col = columns[field.key];
      const raw = col === undefined ? '' : (record[col] ?? '');
      const result = NORMALIZERS[field.key](raw);
      original[field.key] = raw;
      values[field.key] = result.value;
      if (result.error) row.errors.push(result.error);
      if (result.warning) row.warnings.push(result.warning);
      if (!result.error && result.value !== raw) {
        row.changes.push({ field: field.key, label: field.label, before: raw, after: result.value });
      }
    }

    if (row.errors.length > 0) row.status = 'error';
    rows.push(row);
  }

  markDuplicates(rows);
  const { byCourse, byDate } = summarize(rows);

  const count = (s: RowStatus) => rows.filter((r) => r.status === s).length;
  return {
    ok: true,
    rows,
    skippedBlankRows,
    ignoredHeaders: ignored,
    counts: {
      total: rows.length,
      valid: count('valid'),
      duplicate: count('duplicate'),
      error: count('error'),
      changedRows: rows.filter((r) => r.changes.length > 0).length,
    },
    byCourse,
    byDate,
  };
}

/** 有効な行だけを、整形後の値で出力する */
export function buildCleanCsv(result: ProcessResult): string {
  const header = FIELDS.map((f) => f.label);
  const body = result.rows
    .filter((r) => r.status === 'valid')
    .map((r) => FIELDS.map((f) => r.values[f.key]));
  return stringifyCsv([header, ...body]);
}

/** すべての行について判定と理由を出力する（元の値を併記） */
export function buildReportCsv(result: ProcessResult): string {
  const header = ['行番号', '判定', '理由・確認事項', '修正内容', ...FIELDS.map((f) => `${f.label}（元の値）`)];
  const body = result.rows.map((r) => [
    String(r.rowNumber),
    STATUS_LABEL[r.status],
    [...r.errors, ...r.duplicateReasons, ...r.warnings].join(' / '),
    r.changes.map((c) => `${c.label}: ${c.before} → ${c.after}`).join(' / '),
    ...FIELDS.map((f) => r.original[f.key]),
  ]);
  return stringifyCsv([header, ...body]);
}
