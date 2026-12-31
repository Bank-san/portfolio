export const mushiking = {
  id: 'mushiking-gba',
  work: 'mushiking-gba-drop-research',
  title: 'ムシキングGBA カード排出ロジックの解析・検証',
  shortTitle: '日付を動かして、カードの出やすさを比べる',
  description: '同じカードでも、物語の中で月が変わると出やすさはどう変わるのか。抽選の仕組みを読み解き、ゲーム画面で受け取るところまで確かめました。',
  period: '2026年12月30日',
};

// 公開集計 data/card_weights.csv の代表例。確認されたストーリーの3列のみ。
export const cards = [
  { name: 'ギラファノコギリクワガタ', weights: [1, 3, 5] },
  { name: 'グランディスオオクワガタ', weights: [6, 18, 30] },
  { name: 'エレファスゾウカブト', weights: [16, 48, 80] },
  { name: 'オオクワガタ', weights: [97, 92, 87] },
];

export const periods = ['2005年7〜9月', '2005年10〜12月', '2006年1〜7月'];
export const percent = (weight: number) => (weight / 6000 * 100).toFixed(4) + '%';
