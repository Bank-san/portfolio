import { COURSE_ALIASES, MAX_PEOPLE, type Course } from './schema';

/** 正規化の結果。error がある場合その行は出力対象から外す。warning は出力するが確認を促す。 */
export interface FieldResult {
  value: string;
  error?: string;
  warning?: string;
}

/** 全角英数記号→半角、半角カナ→全角などの互換文字を統一する */
export function nfkc(value: string): string {
  return value.normalize('NFKC');
}

/** 前後の空白を除き、連続する空白（全角スペース・タブ・改行を含む）を半角スペース1つにまとめる */
export function collapseSpaces(value: string): string {
  return value.replace(/[\s　]+/g, ' ').trim();
}

/** ひらがなをカタカナに変換する */
export function hiraganaToKatakana(value: string): string {
  return value.replace(/[ぁ-ゖ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) + 0x60));
}

const pad2 = (n: number) => String(n).padStart(2, '0');

function isValidDate(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1) return false;
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return d <= last;
}

export function normalizeId(raw: string): FieldResult {
  const value = collapseSpaces(nfkc(raw)).replace(/\s/g, '').toUpperCase();
  if (value === '') return { value, error: '申込IDが空です' };
  return { value };
}

/**
 * 申込日時を「YYYY-MM-DD HH:mm」（時刻がなければ「YYYY-MM-DD」）にそろえる。
 * 受け付ける例: 2026/11/3 9:05, 2026-11-03 09:05:00, 2026.11.3, 2026年11月3日 9時5分
 */
export function normalizeDateTime(raw: string): FieldResult {
  const s = collapseSpaces(nfkc(raw));
  if (s === '') return { value: s, error: '申込日時が空です' };

  const m =
    s.match(
      /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/,
    ) ?? s.match(/^(\d{4})年(\d{1,2})月(\d{1,2})日(?: ?(\d{1,2})[時:](\d{1,2})分?(?:(\d{1,2})秒)?)?$/);
  if (!m) return { value: s, error: `申込日時「${s}」を日付として読み取れません` };

  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (!isValidDate(y, mo, d)) return { value: s, error: `申込日時「${s}」は存在しない日付です` };

  const date = `${y}-${pad2(mo)}-${pad2(d)}`;
  if (m[4] === undefined) return { value: date };

  const [h, mi] = [Number(m[4]), Number(m[5])];
  const sec = m[6] === undefined ? 0 : Number(m[6]);
  if (h > 23 || mi > 59 || sec > 59) return { value: s, error: `申込日時「${s}」の時刻が不正です` };
  return { value: `${date} ${pad2(h)}:${pad2(mi)}` };
}

export function normalizeName(raw: string): FieldResult {
  const value = collapseSpaces(nfkc(raw));
  if (value === '') return { value, error: '氏名が空です' };
  return { value };
}

export function normalizeKana(raw: string): FieldResult {
  const value = collapseSpaces(hiraganaToKatakana(nfkc(raw)));
  if (value !== '' && !/^[ァ-ヺー・ ]+$/.test(value)) {
    return { value, warning: 'フリガナにカタカナ以外の文字が含まれています' };
  }
  return { value };
}

const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

export function normalizeEmail(raw: string): FieldResult {
  const value = nfkc(raw).replace(/\s/g, '').toLowerCase();
  if (value === '') return { value, error: 'メールアドレスが空です' };
  if (!EMAIL_PATTERN.test(value)) {
    return { value, error: `メールアドレス「${value}」の形式が正しくありません` };
  }
  return { value };
}

/** 電話番号を数字のみ（ハイフンなし）にそろえる。+81 は 0 に置き換える。 */
export function normalizePhone(raw: string): FieldResult {
  const s = nfkc(raw).trim();
  if (s === '') return { value: '' };
  let digits = s.replace(/\D/g, '');
  if (s.startsWith('+81')) digits = `0${digits.slice(2)}`;
  if (!/^0\d{9,10}$/.test(digits)) {
    return { value: digits, warning: `電話番号「${s}」の桁数・形式を確認してください` };
  }
  return { value: digits };
}

export function normalizeCourse(raw: string): FieldResult & { course?: Course } {
  const key = nfkc(raw).replace(/[\s　]/g, '');
  if (key === '') return { value: key, error: '参加コースが空です' };
  const course = COURSE_ALIASES[key];
  if (!course) return { value: key, error: `参加コース「${key}」は定義されていません` };
  return { value: course, course };
}

export function normalizePeople(raw: string): FieldResult {
  const s = nfkc(raw).replace(/[\s　]/g, '').replace(/[名人]$/, '');
  if (s === '') return { value: s, error: '参加人数が空です' };
  if (!/^\d+$/.test(s)) return { value: s, error: `参加人数「${raw.trim()}」が数値ではありません` };
  const n = Number(s);
  if (n < 1 || n > MAX_PEOPLE) {
    return { value: String(n), error: `参加人数は1〜${MAX_PEOPLE}の範囲で入力してください（入力値: ${n}）` };
  }
  return { value: String(n) };
}

/** 備考は自由記述のため内容は変えず、前後の空白のみ取り除く */
export function normalizeNote(raw: string): FieldResult {
  return { value: raw.trim() };
}

/** 重複照合用に氏名から空白を取り除いたキー */
export function nameKey(name: string): string {
  return name.replace(/\s/g, '');
}
