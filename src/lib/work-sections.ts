/**
 * 作品詳細ページの節（見出し・ID・並び順）の定義。
 * 詳細ページ・トップ・できることページのリンクが同じ定義を使い、存在しない節へのリンクをビルド時に検出する。
 * astro:content に依存しないので単体テストできる。
 */

export type SectionId =
  | 'scenes'
  | 'purpose'
  | 'solution'
  | 'features'
  | 'challenges'
  | 'verification'
  | 'role'
  | 'ai-usage'
  | 'tech'
  | 'use-cases';

/** 使う場面。example が true のときは「架空の利用例」と明記する。steps があれば文字と罫線の流れ図を添える */
export interface Scene {
  title: string;
  body: string;
  example?: boolean;
  steps?: string[];
  stepsLabel?: string | null;
}

/** 節の中身に使う作品データ（content.config.ts の works の一部） */
export interface SectionSource {
  scenes?: Scene[];
  /** true のとき、中身のない節は「準備中」も含めて表示しない（概要だけ確認できている作品向け） */
  hideEmptySections?: boolean;
  problem?: string | null;
  solution?: string | null;
  role?: string | null;
  features: string[];
  challenges: string[];
  verification: string[];
  tech: string[];
  aiUsage?: string | null;
  useCases: string[];
}

export type WorkSection =
  | { id: SectionId; title: string; short: string; kind: 'scenes'; scenes: Scene[]; filled: boolean }
  | { id: SectionId; title: string; short: string; kind: 'text'; body: string | null; filled: boolean }
  | { id: SectionId; title: string; short: string; kind: 'list' | 'tags'; items: string[]; filled: boolean };

interface SectionDef {
  id: SectionId;
  title: string;
  /** スマホの短い目次に出す2〜4文字の名前 */
  short: string;
  kind: 'scenes' | 'text' | 'list' | 'tags';
  /** 空欄でも見出しを出し「準備中」と表示する（hideEmptySections の作品を除く） */
  required: boolean;
  pick: (d: SectionSource) => string | string[] | Scene[] | null | undefined;
}

/** 担当範囲がこの文字数以下なら、節にせず概要欄に載せる（「個人開発」の一語だけの節を作らない） */
export const INLINE_ROLE_MAX = 30;

/**
 * 並び順：使う場面 → 目的 → 解決方法 → 機能 → 工夫 → 確認（工夫と確認・制約を近くに置く）→ 担当 → AI の使い方 → 技術 → 応用
 */
const DEFS: SectionDef[] = [
  { id: 'scenes', title: '使う場面', short: '場面', kind: 'scenes', required: false, pick: (d) => d.scenes },
  { id: 'purpose', title: '何のためのものか', short: '目的', kind: 'text', required: true, pick: (d) => d.problem },
  { id: 'solution', title: '解決方法', short: '解決', kind: 'text', required: false, pick: (d) => d.solution },
  { id: 'features', title: '何ができるか', short: '機能', kind: 'list', required: true, pick: (d) => d.features },
  {
    id: 'challenges',
    title: '技術的な難所・工夫',
    short: '工夫',
    kind: 'list',
    required: false,
    pick: (d) => d.challenges,
  },
  {
    id: 'verification',
    title: '確認・テスト',
    short: '確認',
    kind: 'list',
    required: false,
    pick: (d) => d.verification,
  },
  {
    id: 'role',
    title: '担当範囲',
    short: '担当',
    kind: 'text',
    required: false,
    pick: (d) => (isInlineRole(d.role) ? null : d.role),
  },
  { id: 'ai-usage', title: 'AI の使い方', short: 'AI', kind: 'text', required: true, pick: (d) => d.aiUsage },
  { id: 'tech', title: '使用技術', short: '技術', kind: 'tags', required: true, pick: (d) => d.tech },
  { id: 'use-cases', title: '応用できること', short: '応用', kind: 'list', required: true, pick: (d) => d.useCases },
];

export const SECTION_IDS: SectionId[] = DEFS.map((d) => d.id);

export function isInlineRole(role: string | null | undefined): role is string {
  return Boolean(role) && (role as string).length <= INLINE_ROLE_MAX;
}

/** 詳細ページに表示する節を、表示順で返す（任意の節は中身があるときだけ） */
export function detailSections(data: SectionSource): WorkSection[] {
  const result: WorkSection[] = [];
  for (const def of DEFS) {
    const value = def.pick(data);
    const required = def.required && !data.hideEmptySections;
    if (def.kind === 'scenes') {
      const scenes = Array.isArray(value) ? (value as Scene[]) : [];
      if (scenes.length > 0) {
        result.push({ id: def.id, title: def.title, short: def.short, kind: 'scenes', scenes, filled: true });
      }
    } else if (def.kind === 'text') {
      const body = typeof value === 'string' && value.trim() !== '' ? value : null;
      if (body || required) {
        result.push({ id: def.id, title: def.title, short: def.short, kind: 'text', body, filled: Boolean(body) });
      }
    } else {
      const items = Array.isArray(value) ? (value as string[]) : [];
      if (items.length > 0 || required) {
        result.push({ id: def.id, title: def.title, short: def.short, kind: def.kind as 'list' | 'tags', items, filled: items.length > 0 });
      }
    }
  }
  return result;
}

/** その作品の詳細ページに、中身のある節として存在するか */
export function hasFilledSection(data: SectionSource, id: string): boolean {
  return detailSections(data).some((s) => s.id === id && s.filled);
}

export function sectionTitle(id: SectionId): string {
  return DEFS.find((d) => d.id === id)?.title ?? id;
}

/** 一覧ページで各作品の行に付ける ID（詳細ページから「一覧のこの作品へ」戻るときに使う） */
export function workAnchor(slug: string): string {
  return `work-${slug}`;
}

/** 進み具合の括弧書き（例:「公開準備中（デモモードあり）」の「（…）」）を除いた短い表記 */
export function shortStatus(status: string | null | undefined): string | null {
  if (!status) return null;
  return status.replace(/[（(].*$/, '').trim() || status;
}

export type SourceInfo =
  | { kind: 'public'; url: string; label: string }
  | { kind: 'private' | 'none'; label: string };

/**
 * ソースの表示内容。sourcePublic が true のときだけリンクにする。
 * 非公開（URL はあるが未承認）や未定のときは、リンクのない短い状態表示にする（無効なボタンは置かない）
 */
export function sourceInfo(data: {
  source?: string | null;
  sourcePublic?: boolean;
  sourceNote?: string | null;
}): SourceInfo {
  if (data.source && data.sourcePublic === true) {
    return { kind: 'public', url: data.source, label: data.source.replace('https://github.com/', '') };
  }
  if (data.source) return { kind: 'private', label: data.sourceNote ?? '非公開' };
  return { kind: data.sourceNote ? 'private' : 'none', label: data.sourceNote ?? '未定' };
}
