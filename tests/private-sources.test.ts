import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { findLeaks, needles, privateSources } from '../scripts/check-private-sources.mjs';
import { sourceInfo } from '../src/lib/work-sections';

const worksDir = new URL('../src/content/works/', import.meta.url);
const markdown = readdirSync(worksDir)
  .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
  .map((f) => readFileSync(new URL(f, worksDir), 'utf8'));

describe('sourceInfo', () => {
  it('sourcePublic が true のときだけリンクにする', () => {
    expect(sourceInfo({ source: 'https://github.com/a/b', sourcePublic: true })).toEqual({
      kind: 'public',
      url: 'https://github.com/a/b',
      label: 'a/b',
    });
  });

  it('URL があっても未承認なら、リンクのない状態表示にする', () => {
    expect(sourceInfo({ source: 'https://github.com/a/b', sourcePublic: false, sourceNote: '非公開（公開準備中）' })).toEqual({
      kind: 'private',
      label: '非公開（公開準備中）',
    });
    expect(sourceInfo({ source: 'https://github.com/a/b' })).toEqual({ kind: 'private', label: '非公開' });
  });

  it('URL がなければ sourceNote か「未定」を出す', () => {
    expect(sourceInfo({ sourceNote: '非公開' })).toEqual({ kind: 'private', label: '非公開' });
    expect(sourceInfo({})).toEqual({ kind: 'none', label: '未定' });
  });
});

describe('非公開リポジトリの検査（scripts/check-private-sources.mjs）', () => {
  it('sourcePublic が true でない作品の source を非公開として扱う', () => {
    const md = (body: string) => `---\ntitle: x\n${body}\n---\n本文`;
    expect(
      privateSources([
        md('source: https://github.com/a/open\nsourcePublic: true'),
        md('source: https://github.com/a/closed\nsourcePublic: false'),
        md('source: https://github.com/a/unset'),
        md('sourceNote: 非公開'),
      ]),
    ).toEqual(['https://github.com/a/closed', 'https://github.com/a/unset']);
  });

  it('URL と「所有者/リポジトリ」の両方の書き方で見つける', () => {
    expect(needles('https://github.com/a/closed')).toEqual(['github.com/a/closed', 'a/closed']);
    expect(findLeaks('<a href="https://github.com/a/closed">', ['https://github.com/a/closed'])).toContain(
      'github.com/a/closed',
    );
    expect(findLeaks('<dd>a/closed</dd>', ['https://github.com/a/closed'])).toEqual(['a/closed']);
    expect(findLeaks('<a href="https://github.com/a/open">', ['https://github.com/a/closed'])).toEqual([]);
  });

  it('受付システムと話者分離のリポジトリは、公開を承認するまで非公開として扱われる', () => {
    for (const name of ['reception-checkin-system', 'speaker-diarization-script']) {
      const text = readFileSync(new URL(name + '.md', worksDir), 'utf8');
      expect(text).not.toMatch(/^source:/m);
      expect(text).toMatch(/^sourcePublic: false$/m);
      expect(sourceInfo({ sourcePublic: false, sourceNote: '非公開（公開準備中）' })).toEqual({ kind: 'private', label: '非公開（公開準備中）' });
    }
  });

  it('公開を確認済みのソース（見出しスキル・このサイトの CSV 処理）はリンクのまま', () => {
    const urls = privateSources(markdown);
    expect(urls.some((u) => u.includes('slide-headings-ja'))).toBe(false);
    expect(urls.some((u) => u.includes('Bank-san/portfolio'))).toBe(false);
  });
});
