import { describe, expect, it } from 'vitest';
import { countTech, groupByKind, KIND_INFO, KIND_ORDER, type WorkKind } from '../src/lib/work-kinds';

const w = (id: string, kind: WorkKind, tech: string[] = []) => ({ id, data: { kind, tech } });

describe('KIND_ORDER / KIND_INFO', () => {
  it('すべての種類に表示名と説明がある', () => {
    expect([...KIND_ORDER].sort()).toEqual(Object.keys(KIND_INFO).sort());
    for (const kind of KIND_ORDER) {
      expect(KIND_INFO[kind].label).not.toBe('');
      expect(KIND_INFO[kind].description).not.toBe('');
    }
  });
});

describe('groupByKind', () => {
  it('個人制作 → 再制作デモ → 業務の順に分け、元の並び順を保つ', () => {
    const groups = groupByKind([w('a', 'work'), w('b', 'personal'), w('c', 'independent-demo'), w('d', 'personal')]);
    expect(groups.map((g) => g.kind)).toEqual(['personal', 'independent-demo', 'work']);
    expect(groups[0].works.map((x) => x.id)).toEqual(['b', 'd']);
  });

  it('0件の種類は出さない', () => {
    expect(groupByKind([w('a', 'personal')]).map((g) => g.kind)).toEqual(['personal']);
    expect(groupByKind([])).toEqual([]);
  });
});

describe('countTech', () => {
  it('出現回数の多い順、同数なら名前順に並べる', () => {
    const result = countTech([w('a', 'personal', ['Python', 'Astro']), w('b', 'personal', ['Python', 'CSS'])]);
    expect(result).toEqual([
      { name: 'Python', count: 2 },
      { name: 'Astro', count: 1 },
      { name: 'CSS', count: 1 },
    ]);
  });
});
