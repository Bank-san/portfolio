import { getCollection, type CollectionEntry } from 'astro:content';
export { countTech, groupByKind, KIND_INFO, KIND_ORDER, type WorkKind } from './work-kinds';

export type Work = CollectionEntry<'works'>;

/** 公開対象の実績を表示順で取得する */
export async function getPublishedWorks(): Promise<Work[]> {
  const works = await getCollection('works', ({ data }) => !data.draft);
  return works.sort(
    (a, b) => a.data.order - b.data.order || b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

/** 詳細ページを作る実績か。業務で関わったもの・枠だけの掲載は詳細ページを作らない */
export function hasDetailPage(work: Work): boolean {
  return work.data.kind !== 'work' && !work.data.placeholder;
}
