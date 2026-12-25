import { getCollection, type CollectionEntry } from 'astro:content';
import { orderByKind } from './work-kinds';
import type { LinkableWork } from './links';
export { countTech, groupByKind, KIND_INFO, KIND_ORDER, orderByKind, type WorkKind } from './work-kinds';

export type Work = CollectionEntry<'works'>;

/**
 * 公開対象の実績を表示順で取得する。
 * 区分（個人制作 → 再制作デモ → 業務で関与）ごとにまとめ、区分の中は order の小さい順。
 * トップ・一覧・詳細の前後リンクがすべてこの順番を使う
 */
export async function getPublishedWorks(): Promise<Work[]> {
  const works = await getCollection('works', ({ data }) => !data.draft);
  works.sort((a, b) => a.data.order - b.data.order || b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
  return orderByKind(works);
}

/** 詳細ページを作る実績か。業務で関わったもの・枠だけの掲載は詳細ページを作らない */
export function hasDetailPage(work: Work): boolean {
  return work.data.kind !== 'work' && !work.data.placeholder;
}

/** リンク解決（src/lib/links.ts）に渡す形に変換する */
export function toLinkable(work: Work): LinkableWork {
  return {
    id: work.id,
    detail: hasDetailPage(work),
    title: work.data.title,
    shortTitle: work.data.shortTitle,
    data: work.data,
  };
}
