import { mushiking } from './mushiking';

/**
 * 開発記（ブログ形式の特集）のシリーズ。章の本文は src/content/journal/<id>/ に Markdown で置き、
 * ファイルを足すと目次・前後の移動に自動で加わる。作品（制作実績）とは別に数え、作品数には含めない。
 */
export interface JournalSeries {
  id: string;
  /** 関連する作品（制作実績の作品 ID）。作品ページ・一覧からこの特集へリンクする */
  work: string;
  /** ページの見出し（意味のまとまりごとに折り返す） */
  heading: string[];
  /** 正式な題名。見出しの下とページの title に使う */
  title: string;
  /** リンクやパンくずで使う短い呼び名 */
  shortTitle: string;
  /** 題名の下に置く前文 */
  intro: string;
  /** 検索結果や共有時に使う説明 */
  description: string;
  /** 本文の根拠になった開発記録の期間 */
  period: string;
}

export const JOURNALS: JournalSeries[] = [
  {
    id: 'gbc-romhack',
    work: 'gbc-romhack-toolchain',
    heading: ['『テリーのワンダーランド』', 'ハックロム開発記'],
    title: '『モンスターズ2』で『テリーのワンダーランド』を作る',
    shortTitle: '『テリーのワンダーランド』開発記',
    intro:
      'ゲームボーイカラー版『ドラゴンクエストモンスターズ2』をベースに、前作『テリーのワンダーランド』の物語を遊べるようにしています。戦闘やモンスターの配合には、2作目の仕組みを使っています。',
    description:
      'ゲームボーイカラー版『ドラゴンクエストモンスターズ2』をベースに、前作『テリーのワンダーランド』の物語を遊べるようにする非公式の個人制作の開発記です。文字、セーブ、マップ、人物の動き、画面の端、動作確認について、2026年6月から9月の記録をもとに振り返ります。',
    period: '2026年6月〜9月',
  },
];

export function journalForWork(workId: string) {
  if (workId === mushiking.work) return mushiking;
  return JOURNALS.find((j) => j.work === workId);
}

export function journalById(id: string): JournalSeries {
  const journal = JOURNALS.find((j) => j.id === id);
  if (!journal) throw new Error(`journal: 不明なシリーズ ${id}`);
  return journal;
}
