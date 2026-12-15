import { getCollection, type CollectionEntry } from 'astro:content';

export type Work = CollectionEntry<'works'>;

export const KIND_LABEL: Record<Work['data']['kind'], string> = {
  'independent-demo': '独立デモ',
  personal: '個人開発',
  work: '実務',
};

/** 公開対象の実績を表示順で取得する */
export async function getPublishedWorks(): Promise<Work[]> {
  const works = await getCollection('works', ({ data }) => !data.draft);
  return works.sort(
    (a, b) => a.data.order - b.data.order || b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}
