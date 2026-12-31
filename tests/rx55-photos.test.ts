import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const article = readFileSync(join(root, 'src/content/works/bdz-rx55-linux-research.md'), 'utf8');

describe('RX55の実機調査写真', () => {
  it('3枚の公開用画像だけが参照され、実機固有情報や元画像名が記事に残らない', () => {
    const refs = [...article.matchAll(/^  - src: (\/works\/rx55\/[a-z-]+\.webp)\n    width: (\d+)\n    height: (\d+)\n    alt: (.+)\n    caption: (.+)$/gm)];
    expect(refs).toHaveLength(3);
    expect(new Set(refs.map((ref) => ref[1])).size).toBe(3);
    expect(readdirSync(join(root, 'public/works/rx55')).sort()).toEqual(
      refs.map((ref) => ref[1].split('/').at(-1)).sort(),
    );
    expect(article).not.toMatch(/IMG_|libfile_|192\.168\.|bdz-rx55-lab/i);
    expect(article).toContain('独自OSの起動には至らず');
    expect(article).toContain('OSの保存場所は特定できませんでした');
    expect(article).toContain('sourcePublic: false');
  });

  it('全画像を軽量WebPに再符号化し、元のEXIF・XMP等を含まない。寸法も一致する', () => {
    const refs = [...article.matchAll(/^  - src: (\/works\/rx55\/[a-z-]+\.webp)\n    width: (\d+)\n    height: (\d+)$/gm)];
    for (const [, path, width, height] of refs) {
      const data = readFileSync(join(root, 'public', path));
      expect(data.toString('ascii', 0, 4)).toBe('RIFF');
      expect(data.toString('ascii', 8, 12)).toBe('WEBP');
      expect(data.length).toBeLessThan(200_000);
      const chunks = [];
      let dimensions: number[] | undefined;
      for (let at = 12; at + 8 <= data.length; ) {
        const type = data.toString('ascii', at, at + 4);
        const length = data.readUInt32LE(at + 4);
        chunks.push(type);
        if (type === 'VP8 ') {
          const bytes = at + 8;
          expect(data.subarray(bytes + 3, bytes + 6).toString('hex')).toBe('9d012a');
          dimensions = [data.readUInt16LE(bytes + 6) & 0x3fff, data.readUInt16LE(bytes + 8) & 0x3fff];
        }
        at += 8 + length + (length % 2);
      }
      expect(chunks).toEqual(['VP8 ']); // no EXIF, XMP, comments or other metadata chunks
      expect(dimensions).toEqual([Number(width), Number(height)]);
    }
  });
});
