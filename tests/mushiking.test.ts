import { describe, expect, it } from 'vitest';
import { cards, mushiking, percent, periods } from '../src/data/mushiking';
import { journalForWork } from '../src/data/journal';

describe('ムシキングGBAの技術調査', () => {
  it('作品から対応する単独記事を引ける', () => {
    expect(journalForWork(mushiking.work)?.id).toBe('mushiking-gba');
  });

  it('カード1種の重みを6,000で割り、未確認のD列を含めない', () => {
    expect(periods).toEqual(['2005年7〜9月', '2005年10〜12月', '2006年1〜7月']);
    expect(cards.map(card => card.weights.map(percent))).toEqual([
      ['0.0167%', '0.0500%', '0.0833%'],
      ['0.1000%', '0.3000%', '0.5000%'],
      ['0.2667%', '0.8000%', '1.3333%'],
      ['1.6167%', '1.5333%', '1.4500%'],
    ]);
  });
});
