import { describe, expect, it } from 'vitest';
import { detailSections, hasFilledSection, isInlineRole, shortStatus, workAnchor } from '../src/lib/work-sections';
import { resolveLink, type LinkableWork } from '../src/lib/links';
import { orderByKind, type WorkKind } from '../src/lib/work-kinds';

const base = { features: [], challenges: [], verification: [], tech: [], useCases: [] };

describe('detailSections', () => {
  it('工夫と確認を隣り合わせにし、使用技術は後ろに置く', () => {
    const ids = detailSections({
      ...base,
      problem: '目的',
      features: ['a'],
      challenges: ['b'],
      verification: ['c'],
      tech: ['TS'],
      aiUsage: 'AI',
      useCases: ['d'],
    }).map((s) => s.id);
    expect(ids).toEqual(['purpose', 'features', 'challenges', 'verification', 'ai-usage', 'tech', 'use-cases']);
  });

  it('必須の節は空でも出し（準備中）、任意の節は中身があるときだけ出す', () => {
    const sections = detailSections(base);
    expect(sections.map((s) => s.id)).toEqual(['purpose', 'features', 'ai-usage', 'tech', 'use-cases']);
    expect(sections.every((s) => !s.filled)).toBe(true);
  });

  it('使う場面は先頭に置き、場面がなければ出さない', () => {
    const scenes = [{ title: '場面', body: '本文', example: true, steps: ['a', 'b'] }];
    const sections = detailSections({ ...base, scenes, problem: '目的' });
    expect(sections[0]).toMatchObject({ id: 'scenes', kind: 'scenes', filled: true, scenes });
    expect(detailSections({ ...base, scenes: [] }).some((s) => s.id === 'scenes')).toBe(false);
  });

  it('hideEmptySections のときは、必須の節でも中身がなければ出さない（準備中を表示しない）', () => {
    const ids = detailSections({ ...base, hideEmptySections: true, challenges: ['x'], tech: ['PWA'] }).map((s) => s.id);
    expect(ids).toEqual(['challenges', 'tech']);
  });

  it('短い担当範囲は節にせず概要欄に回し、長いものは節にする', () => {
    expect(isInlineRole('個人開発')).toBe(true);
    expect(detailSections({ ...base, role: '個人開発' }).some((s) => s.id === 'role')).toBe(false);
    const long = '担当範囲の記載は準備中です。実装は AI コーディングエージェントを使って行っています。';
    expect(isInlineRole(long)).toBe(false);
    expect(detailSections({ ...base, role: long }).some((s) => s.id === 'role')).toBe(true);
  });

  it('hasFilledSection は中身のある節だけを true にする', () => {
    expect(hasFilledSection({ ...base, challenges: ['x'] }, 'challenges')).toBe(true);
    expect(hasFilledSection(base, 'features')).toBe(false);
    expect(hasFilledSection(base, 'no-such-section')).toBe(false);
  });
});

describe('shortStatus / workAnchor', () => {
  it('括弧書きを除いた進み具合を返す', () => {
    expect(shortStatus('公開準備中（デモモードあり）')).toBe('公開準備中');
    expect(shortStatus('公開中')).toBe('公開中');
    expect(shortStatus(null)).toBeNull();
  });

  it('一覧の行 ID は作品のファイル名から作る', () => {
    expect(workAnchor('reception-checkin-system')).toBe('work-reception-checkin-system');
  });
});

describe('resolveLink', () => {
  const works: LinkableWork[] = [
    { id: 'desk', detail: true, title: '受付システム', shortTitle: '受付', data: { ...base, verification: ['テスト'] } },
    { id: 'job', detail: false, title: '業務の作品', data: base },
  ];
  const pages = [{ href: '/ai-development/', label: 'AI駆動開発' }];

  it('作品・節・ページをサイト内のパスに変換する', () => {
    expect(resolveLink('desk', works, pages)).toEqual({ path: '/works/desk/', label: '受付' });
    expect(resolveLink('desk#verification', works, pages)).toEqual({
      path: '/works/desk/#verification',
      label: '受付',
      section: '確認・テスト',
    });
    expect(resolveLink('/ai-development/', works, pages)).toEqual({ path: '/ai-development/', label: 'AI駆動開発' });
  });

  it('詳細ページがない作品は一覧の該当行へリンクする', () => {
    expect(resolveLink('job', works, pages).path).toBe('/works/#work-job');
  });

  it('存在しない作品・節・ページはエラーにする（ビルドを止める）', () => {
    expect(() => resolveLink('nope', works, pages)).toThrow();
    expect(() => resolveLink('desk#challenges', works, pages)).toThrow();
    expect(() => resolveLink('job#features', works, pages)).toThrow();
    expect(() => resolveLink('/missing/', works, pages)).toThrow();
  });
});

describe('orderByKind', () => {
  const w = (id: string, kind: WorkKind) => ({ id, data: { kind, tech: [] } });
  it('どのページでも同じ順番（区分 → 元の並び）になる', () => {
    const ordered = orderByKind([w('demo', 'independent-demo'), w('a', 'personal'), w('job', 'work'), w('b', 'personal')]);
    expect(ordered.map((x) => x.id)).toEqual(['a', 'b', 'demo', 'job']);
  });
});
