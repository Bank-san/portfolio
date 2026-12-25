/**
 * 生成サイト（dist）に、非公開のリポジトリ（sourcePublic が true でない作品の source）への
 * リンクや URL が含まれていないかを検査する。npm run build の後に自動で実行される（postbuild）。
 * 見つかったら終了コード 1 で止める。
 *
 *   node scripts/check-private-sources.mjs [distのパス]
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** 作品の frontmatter から source と sourcePublic を読み、非公開の URL を返す */
export function privateSources(markdownFiles) {
  const result = [];
  for (const text of markdownFiles) {
    const fm = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
    const source = /^source:\s*(https?:\/\/\S+)\s*$/m.exec(fm)?.[1];
    const isPublic = /^sourcePublic:\s*true\s*$/m.test(fm);
    if (source && !isPublic) result.push(source.replace(/\/+$/, ''));
  }
  return result;
}

/** URL から検索に使う文字列（https:// を除いた形と、github.com を除いた「所有者/リポジトリ」の形） */
export function needles(url) {
  const bare = url.replace(/^https?:\/\//, '');
  const ownerRepo = bare.replace(/^github\.com\//, '');
  return [...new Set([bare, ownerRepo])];
}

/** テキストの中に非公開 URL が含まれていれば、その文字列を返す */
export function findLeaks(text, urls) {
  return urls.flatMap((u) => needles(u).filter((n) => text.includes(n)));
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function main() {
  const dist = process.argv[2] ?? join(ROOT, 'dist');
  const worksDir = join(ROOT, 'src/content/works');
  const md = readdirSync(worksDir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => readFileSync(join(worksDir, f), 'utf8'));
  const urls = privateSources(md);
  const files = walk(dist).filter((f) => /\.(html|js|css|xml|txt|json|svg)$/.test(f));
  const leaks = files.flatMap((f) => findLeaks(readFileSync(f, 'utf8'), urls).map((n) => `${f.slice(dist.length)}: ${n}`));
  if (leaks.length > 0) {
    console.error(`非公開リポジトリへの参照が生成サイトに含まれています（${leaks.length} 件）:\n${leaks.join('\n')}`);
    process.exit(1);
  }
  console.log(`非公開ソースの検査: ${urls.length} 件の非公開 URL について ${files.length} ファイルを確認し、参照なし`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
