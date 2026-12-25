/**
 * 作品の説明図（文字と罫線だけで描く。画像は使わない）。作品の frontmatter の figure で指定する。
 * 文言は作品の「技術的な難所・工夫」に書いた内容の言い換えに限る。
 */
export const FIGURES = {
  'qr-repeat': {
    label: '処理の例',
    question: '同じコードを10秒以内に続けて読んだら？',
    steps: ['入館を記録', 'もう一度読取', '記録は1件'],
    answer: '続けて読み取っても二重に記録しないよう、同じコードの読み取りを抑えています。',
    note: '図は処理の説明です。このサイトでは操作できません。',
  },
} as const;

export type FigureId = keyof typeof FIGURES;
