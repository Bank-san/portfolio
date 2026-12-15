/**
 * 架空の「講座申込」CSV の項目定義。
 * 実在の業務データ・様式とは関係のない、デモ用に新規作成した定義です。
 */

export type FieldKey =
  | 'id'
  | 'appliedAt'
  | 'name'
  | 'kana'
  | 'email'
  | 'phone'
  | 'course'
  | 'people'
  | 'note';

export interface FieldDef {
  key: FieldKey;
  /** 出力 CSV で使う見出し */
  label: string;
  required: boolean;
  /** 入力 CSV の見出しとして受け付ける別名（空白・全角半角の違いは無視） */
  aliases: readonly string[];
}

export const FIELDS: readonly FieldDef[] = [
  { key: 'id', label: '申込ID', required: true, aliases: ['ID', '申込番号', '受付番号'] },
  { key: 'appliedAt', label: '申込日時', required: true, aliases: ['申込日', '受付日時', '日時'] },
  { key: 'name', label: '氏名', required: true, aliases: ['名前', 'お名前'] },
  { key: 'kana', label: 'フリガナ', required: false, aliases: ['ふりがな', 'カナ', 'よみがな'] },
  { key: 'email', label: 'メールアドレス', required: true, aliases: ['メール', 'Eメール', 'email', 'mail'] },
  { key: 'phone', label: '電話番号', required: false, aliases: ['電話', 'TEL', '連絡先電話番号'] },
  { key: 'course', label: '参加コース', required: true, aliases: ['コース', '講座', '申込コース'] },
  { key: 'people', label: '参加人数', required: true, aliases: ['人数'] },
  { key: 'note', label: '備考', required: false, aliases: ['メモ', 'コメント'] },
];

export const COURSES = ['入門講座', '応用講座', '個別相談会'] as const;
export type Course = (typeof COURSES)[number];

/** 表記ゆれを正式なコース名に寄せるための対応表（空白除去・NFKC 後の文字列で照合） */
export const COURSE_ALIASES: Readonly<Record<string, Course>> = {
  入門: '入門講座',
  入門講座: '入門講座',
  応用: '応用講座',
  応用講座: '応用講座',
  個別相談: '個別相談会',
  個別相談会: '個別相談会',
};

export const MAX_PEOPLE = 10;
