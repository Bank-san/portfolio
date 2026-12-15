/** サイト全体の設定。公開前に確定していない情報は「準備中」としておく */
export const SITE = {
  name: 'Bank',
  title: 'Bank ポートフォリオ',
  description:
    'Bank の制作実績をまとめたポートフォリオです。ブラウザ拡張、バイナリ解析のツール群、ローカル LLM の検証、CAD のプログラム生成など、作ったものを仕組み・技術的な難所・AI の使い方とあわせて紹介しています。',
  githubUser: 'https://github.com/Bank-san',
  repository: 'https://github.com/Bank-san/portfolio',
} as const;

export const NAV = [
  { href: '/', label: 'トップ' },
  { href: '/works/', label: '制作実績' },
  { href: '/demos/', label: 'デモ' },
  { href: '/skills/', label: 'スキル' },
  { href: '/ai-development/', label: 'AI駆動開発' },
  { href: '/capabilities/', label: 'できること' },
  { href: '/contact/', label: 'GitHub・連絡先' },
] as const;
