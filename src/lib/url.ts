/** サイト内リンクに base path（/portfolio）を付ける */
export function withBase(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${base}/${clean}`;
}

/** ナビゲーションの現在地判定用に base path と末尾のスラッシュを取り除く */
export function stripBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return `/${rest.replace(/^\/|\/$/g, '')}`;
}
