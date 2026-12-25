/** サイト全体の設定。公開前に確定していない情報は「準備中」としておく */
export const SITE = {
  name: 'Bank-san',
  title: 'Bank-san ポートフォリオ',
  description:
    'Bank-san の制作実績をまとめたポートフォリオです。ブラウザ拡張、バイナリ解析のツール群、ローカル LLM の検証、CAD のプログラム生成など、作ったものを仕組み・技術的な難所・AI の使い方とあわせて紹介しています。',
  githubUser: 'https://github.com/Bank-san',
  repository: 'https://github.com/Bank-san/portfolio',
} as const;

/**
 * サイト内のページ。label はページ名（フッター・リンク表示）、short はヘッダーでの短い名前。
 * place: main = ヘッダーに常に出す / wide = 広い画面だけヘッダーに出し、狭い画面では「その他」に入れる / more = 「その他」に入れる / footer = フッターだけ（トップへはロゴから戻る）
 */
export const NAV = [
  { href: '/', label: 'トップ', short: 'トップ', place: 'footer' },
  { href: '/works/', label: '制作実績', short: '作品', place: 'main' },
  { href: '/capabilities/', label: 'できること', short: 'できること', place: 'main' },
  { href: '/ai-development/', label: 'AI駆動開発', short: '開発の進め方', place: 'wide' },
  { href: '/design/', label: 'デザイン', short: 'デザイン', place: 'wide' },
  { href: '/journal/gbc-romhack/', label: '『テリーのワンダーランド』開発記', short: '開発記', place: 'more' },
  { href: '/demos/', label: 'デモ', short: 'デモ', place: 'more' },
  { href: '/skills/', label: 'スキル', short: 'このサイトの技術', place: 'more' },
  { href: '/contact/', label: 'GitHub・連絡先', short: '連絡先', place: 'more' },
] as const;
