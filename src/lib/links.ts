/**
 * 「関心」「できること」「トップの問い」などから作品・節・ページへ張るリンクを解決する。
 * キーの書き方:
 *   - "reception-checkin-system"              … 作品の詳細ページ（詳細ページがない作品は一覧の該当行）
 *   - "reception-checkin-system#verification" … 作品の詳細ページの節
 *   - "/ai-development/"                       … サイト内のページ（NAV に載っているもの）
 * 存在しない作品・節・ページを指定したら例外を投げ、ビルドを止めて気づけるようにする。
 * astro:content に依存しないので単体テストできる。
 */
import { hasFilledSection, sectionTitle, workAnchor, type SectionId, type SectionSource } from './work-sections';

export interface LinkableWork {
  id: string;
  /** 詳細ページを作る作品か */
  detail: boolean;
  title: string;
  shortTitle?: string | null;
  data: SectionSource;
}

export interface LinkablePage {
  href: string;
  label: string;
}

export interface ResolvedLink {
  /** base path を付ける前のサイト内パス（# 以降を含む） */
  path: string;
  /** 作品名またはページ名 */
  label: string;
  /** 節を指しているときの節の見出し */
  section?: string;
}

export function resolveLink(key: string, works: LinkableWork[], pages: readonly LinkablePage[]): ResolvedLink {
  if (key.startsWith('/')) {
    const page = pages.find((p) => p.href === key);
    if (!page) throw new Error(`links: 不明なページ ${key}`);
    return { path: key, label: page.label };
  }
  const [slug, section] = key.split('#');
  const work = works.find((w) => w.id === slug);
  if (!work) throw new Error(`links: 不明な作品 ${slug}`);
  const label = work.shortTitle || work.title;
  if (!work.detail) {
    if (section) throw new Error(`links: ${slug} には詳細ページがないため節 #${section} を指定できません`);
    return { path: `/works/#${workAnchor(slug)}`, label };
  }
  if (section) {
    if (!hasFilledSection(work.data, section)) throw new Error(`links: ${slug} に節 #${section} がありません`);
    return { path: `/works/${slug}/#${section}`, label, section: sectionTitle(section as SectionId) };
  }
  return { path: `/works/${slug}/`, label };
}
