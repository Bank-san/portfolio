/**
 * トップ・できることページに出す「関心のあること」と「できること」。
 * どちらも掲載している作品から読み取れる範囲で書き、根拠の作品へリンクする。
 * links の値は src/content/works/ のファイル名（拡張子なし）か、/ で始まるサイト内のパス。
 */
export interface ProfileItem {
  title: string;
  body: string;
  links: string[];
}

export const INTERESTS: ProfileItem[] = [
  {
    title: 'データを外に出さずに、手元で処理すること',
    body: '音声の文字起こし、LLM の実行、CSV の整形、打鍵の記録を、クラウドに送らず手元の PC やブラウザの中で完結させています。',
    links: ['speaker-diarization-script', 'local-llm-memory-guard', 'csv-application-checker', 'etyping-keystroke-stats'],
  },
  {
    title: '仕様の分からないものを読み解くこと',
    body: '仕様書のないゲームの ROM の形式や、既存の Web サイトの画面の構造を、自分で調べて扱えるようにしています。',
    links: ['gbc-romhack-toolchain', 'etyping-keystroke-stats'],
  },
  {
    title: 'AI エージェントに仕事を任せる仕組みづくり',
    body: 'エージェントが読む作業ルール（スキル）や、設計・判断を人が持ち、調査や実装をエージェントに分担させる進め方を作っています。',
    links: ['slide-headings-ja', 'gbc-romhack-toolchain'],
  },
  {
    title: '測って確かめること',
    body: '動作の検証・干渉の検査・メモリの監視を自動化し、測れたことと測れなかったことを分けて記録しています。',
    links: ['local-llm-memory-guard', 'gadget-case-cad', 'gbc-romhack-toolchain'],
  },
  {
    title: '現場の手間を減らす道具と、実物につながるものづくり',
    body: '受付や申込データの整理のような日々の作業を減らす道具や、3D プリンターで出力する形状をコードで作ることにも取り組んでいます。',
    links: ['reception-checkin-system', 'csv-application-checker', 'gadget-case-cad'],
  },
];

export const CAPABILITIES: ProfileItem[] = [
  {
    title: 'ブラウザで動くツール・拡張機能',
    body: 'サーバーを用意せずにブラウザの中で動くツールや、既存の Web サービスに表示や計測を足す Chrome 拡張を作れます。',
    links: ['etyping-keystroke-stats', 'csv-application-checker', 'reception-checkin-system'],
  },
  {
    title: 'スプレッドシートと外部サービスを使った小規模な業務システム',
    body: 'Google Apps Script とスプレッドシートを裏側に、QR コードの読み取りや LINE への通知を組み合わせた受付システムを作っています。',
    links: ['reception-checkin-system'],
  },
  {
    title: 'データ・バイナリの解析と変換',
    body: 'CSV の整形・照合・集計から、独自形式のバイナリの読み書き、差分パッチの生成まで、データを読み解いて変換するツールを作れます。',
    links: ['csv-application-checker', 'gbc-romhack-toolchain'],
  },
  {
    title: '音声・LLM をローカルで動かす処理',
    body: '公開されている AI モデルを組み合わせ、手元の Mac で文字起こし・話者分離・LLM の実行を行う仕組みを作れます。',
    links: ['speaker-diarization-script', 'local-llm-memory-guard'],
  },
  {
    title: 'AI エージェント向けのスキル・作業手順の設計',
    body: 'Claude Code や Codex に守らせるルールをスキルとして書き、複数のエージェントで分担する開発の手順と記録の仕組みを作れます。',
    links: ['slide-headings-ja', 'gbc-romhack-toolchain', '/ai-development/'],
  },
  {
    title: 'コードで作る 3D 形状と自動検査',
    body: '寸法を設定ファイルにまとめ、CAD の形状生成・部品どうしの干渉の検査・3D プリンター用データの出力までをプログラムで行えます。',
    links: ['gadget-case-cad'],
  },
  {
    title: 'テストと自動検証',
    body: '単体テスト、GitHub Actions での自動テスト・公開、エミュレータを使った画面の自動確認など、作ったものを確かめる仕組みを付けられます。',
    links: ['csv-application-checker', 'reception-checkin-system', 'gbc-romhack-toolchain'],
  },
];
