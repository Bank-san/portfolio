/** 実績の種類の定義（astro:content に依存しないので単体テストできる） */
export type WorkKind = 'personal' | 'independent-demo' | 'work';

export const KIND_ORDER: WorkKind[] = ['personal', 'independent-demo', 'work'];

export const KIND_INFO: Record<WorkKind, { label: string; code: string; heading: string; description: string }> = {
  personal: {
    label: '個人制作',
    code: 'personal',
    heading: '個人の制作物',
    description: '自分で企画して作ったもの。ソースの公開状況は作品ごとに記載しています。',
  },
  'independent-demo': {
    label: '再制作デモ',
    code: 'demo',
    heading: '再制作デモ',
    description:
      '業務経験を一般化し、架空のデータと新しく書いたコードで作り直したデモ。実際の業務で作成・納品したものではありません。',
  },
  work: {
    label: '業務で関与',
    code: 'work',
    heading: '業務で関わったもの',
    description: '業務の中身（コード・資料・データ）は載せず、関わったことだけを記載しています。',
  },
};

/** 集計に必要な最小の形（astro:content のエントリーもこの形を満たす） */
interface WorkLike {
  data: { kind: WorkKind; tech: string[] };
}

/** 種類ごとに分ける（表示順は KIND_ORDER、0件の種類は除く） */
export function groupByKind<T extends WorkLike>(works: T[]): { kind: WorkKind; works: T[] }[] {
  return KIND_ORDER.map((kind) => ({ kind, works: works.filter((w) => w.data.kind === kind) })).filter(
    (g) => g.works.length > 0,
  );
}

/** 使用技術を出現回数の多い順（同数なら名前順）に集計する */
export function countTech(works: WorkLike[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const w of works) for (const t of w.data.tech) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ja'));
}

/**
 * 区分の順に並べ直した1本の並び（一覧・前後の作品・目次で共通に使う）。
 * 区分の中は元の並び順を保つ。ページによって作品の順番が変わらないようにするため
 */
export function orderByKind<T extends WorkLike>(works: T[]): T[] {
  return groupByKind(works).flatMap((g) => g.works);
}
