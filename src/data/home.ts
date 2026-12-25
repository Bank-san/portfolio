/**
 * トップページの文言。どれも掲載している作品の文章（src/content/works/）を短く言い換えたもので、新しい事実は足さない。
 * 作品の区分・進み具合・リンク先は作品データから毎回取り出すので、ここには書かない。
 * link の書き方は src/lib/links.ts を参照（存在しない作品・節を書くとビルドが止まる）。
 */

export const HERO = {
  kicker: 'PERSONAL PORTFOLIO',
  /** 2行目は強調色で出す */
  title: ['遊びも、暮らしも、', '自分でつくる。'],
  /** 句のまとまりで折り返す（途中で改行しない） */
  lead: ['ゲームのハックロムと専用ツール、', '家庭管理アプリなどを作っています。'],
};

/**
 * 代表作。2本を同じ扱い（同じ見た目・同じ項目）で並べる。
 * カードの「紹介を読む」で説明が開き、題名と絵からはそのまま詳細ページへ進める。
 * 説明はどれも作品ページの文章の言い換え（おうちOS の場面は作品ページと同じ架空の例）。
 */
export const FEATURED: {
  work: string;
  /** 区分の短い英字表記（飾りの小見出し） */
  type: string;
  title: string;
  /** 題名に続けて小さく出す語 */
  small?: string;
  /** 句のまとまりで折り返す */
  brief: string[];
  explainTitle: string;
  explainBody: string;
  link: { key: string; label: string };
}[] = [
  {
    work: 'gbc-romhack-toolchain',
    type: 'GAME BOY COLOR',
    title: 'ハックロム',
    small: 'と自作ツール',
    brief: ['ゲームを解析し、', '改造用のツールを自作。'],
    explainTitle: 'ハックロムをどう作る？',
    explainBody:
      '仕様書のない古いゲームの ROM を読み解き、元の仕組みを残したまま中身を作り替えるためのツール群を自作しています。元の ROM は読み取り専用にし、変更箇所は差分パッチにまとめます。',
    link: { key: 'gbc-romhack-toolchain', label: '作品ページを読む' },
  },
  {
    work: 'ouchi-os',
    type: 'WEB APP',
    title: 'おうちOS',
    brief: ['献立の材料と日用品を、', 'ふたりの買い物リストに。'],
    explainTitle: '親子丼の日の買い物（架空の例）',
    explainBody:
      'レシピを見ながら卵を、日用品の在庫から残り少ないキッチンペーパーを、同じリストに追加。帰りにお店に寄る人が同じリストを開き、買ったものにチェックを入れます。',
    link: { key: 'ouchi-os', label: '買い物と家事のやり取りを読む' },
  },
];

/** ハックロムと専用ツールを掘り下げる入口。どれも作品ページの該当する節の言い換え */
export const ROMHACK_TOPICS = [
  {
    topic: '元 ROM を守る',
    question: '元の ROM を壊さずに改造するには？',
    body: 'サイズと SHA-256 を照合してから読み込み、元 ROM は読み取り専用に。変更箇所は差分パッチにまとめます。',
    link: { key: 'gbc-romhack-toolchain#features', label: '安全装置とツールの一覧' },
  },
  {
    topic: '不具合の原因',
    question: '途中で止まる・速度がずれる原因は？',
    body: 'エミュレータ上の実行トレースから1つずつ特定しました（待ち時間のカウンタの桁あふれ など）。',
    link: { key: 'gbc-romhack-toolchain#challenges', label: '原因特定の工夫を読む' },
  },
  {
    topic: 'AI との分担',
    question: 'AI エージェントに何を任せる？',
    body: '設計・判断・レビューはメインのセッション、調査・ダンプ・ビルドは実行役に。結果には「確かめた事実」か「推測」かを付けさせています。',
    link: { key: 'gbc-romhack-toolchain#ai-usage', label: 'AI の使い方を読む' },
  },
];

/** 具体的な問いから、各作品の根拠（工夫の節・デモ）へ */
export const QUESTIONS = [
  {
    work: 'etyping-keystroke-stats',
    topic: '打鍵の判定',
    question: '「ん」を n でも nn でも、正しく数えるには？',
    body: '打鍵の瞬間ではなく、画面に確定した文字が進んだかで正しい入力を判定し、キーごとの遅れを数えます。',
    link: { key: 'etyping-keystroke-stats#challenges', label: '判定の工夫を読む' },
  },
  {
    work: 'local-llm-memory-guard',
    topic: 'ローカル AI',
    question: '大きなモデルを読むとき、いつ実験を止める？',
    body: '止める条件（メモリ圧迫の警告）を先に決めてから試し、安全装置が止めたところまでを記録しています。',
    link: { key: 'local-llm-memory-guard#challenges', label: '停止条件と記録を読む' },
  },
  {
    work: 'csv-application-checker',
    topic: '架空データで試せる',
    question: '同じ名前なら、片方を消しますか？',
    body: '同名だけでは別人かもしれません。氏名だけが一致する申込は除外せず「要確認」に残します。',
    /** サンプルを読み込んだ状態でデモを開き、「要確認」の行だけを表示する */
    demo: { path: '/demos/csv-checker/?sample=1&filter=warning', label: '申込CSVで試す' },
    link: { key: 'csv-application-checker#features', label: '判定の詳細' },
  },
];
