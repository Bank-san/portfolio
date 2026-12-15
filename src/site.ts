/** サイト全体の設定。公開前に確定していない情報は「準備中」としておく */
export const SITE = {
  name: 'Bank',
  title: 'Bank ポートフォリオ',
  description:
    'Bank の制作実績と操作できるデモをまとめたポートフォリオです。CSV などのデータ整理を中心に、作ったものと作り方を紹介しています。',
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
