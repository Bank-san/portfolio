import sampleCsv from './sample-applications.csv?raw';
import { decodeCsvBytes } from '../../lib/csv/decode';
import {
  buildCleanCsv,
  buildReportCsv,
  processApplicationsCsv,
  STATUS_LABEL,
  type ProcessedRow,
  type ProcessResult,
} from '../../lib/applications/process';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_RENDERED_ROWS = 1000;

type Filter = 'all' | 'valid' | 'duplicate' | 'error' | 'warning' | 'changed';
const FILTERS: Filter[] = ['all', 'valid', 'duplicate', 'error', 'warning', 'changed'];

function isFilter(value: string | null): value is Filter {
  return value !== null && (FILTERS as string[]).includes(value);
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options: { className?: string; text?: string } = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  node.append(...children);
  return node;
}

/** スマートフォン幅でカード表示にするとき、各セルの見出しとして使う */
function labeled<T extends HTMLElement>(node: T, label: string): T {
  node.dataset.label = label;
  return node;
}

function query<T extends Element>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`要素が見つかりません: ${selector}`);
  return found;
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = el('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function matchesFilter(row: ProcessedRow, filter: Filter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'warning':
      return row.warnings.length > 0;
    case 'changed':
      return row.changes.length > 0;
    default:
      return row.status === filter;
  }
}

function detailItem(kind: 'error' | 'duplicate' | 'warning' | 'change', label: string, body: Node[]) {
  return el('li', {}, [el('span', { className: `detail-kind detail-kind--${kind}`, text: label }), ...body]);
}

function renderDetails(row: ProcessedRow): HTMLElement {
  const list = el('ul', { className: 'detail-list' });
  for (const e of row.errors) list.append(detailItem('error', 'エラー', [document.createTextNode(e)]));
  for (const d of row.duplicateReasons) {
    list.append(detailItem('duplicate', '重複', [document.createTextNode(d)]));
  }
  for (const w of row.warnings) list.append(detailItem('warning', '要確認', [document.createTextNode(w)]));
  for (const c of row.changes) {
    list.append(
      detailItem('change', '整形', [
        document.createTextNode(`${c.label}: `),
        el('span', { className: 'before cell-value', text: c.before === '' ? '（空）' : c.before }),
        document.createTextNode(' → '),
        el('span', { className: 'after cell-value', text: c.after === '' ? '（空）' : c.after }),
      ]),
    );
  }
  if (list.childElementCount === 0) {
    list.append(el('li', { className: 'muted', text: '問題なし・整形なし' }));
  }
  return list;
}

export function initCsvChecker() {
  const status = query<HTMLElement>('[data-status]');
  const results = query<HTMLElement>('[data-results]');
  const stats = query<HTMLElement>('[data-stats]');
  const notes = query<HTMLElement>('[data-notes]');
  const byCourse = query<HTMLElement>('[data-by-course]');
  const byDate = query<HTMLElement>('[data-by-date]');
  const rowsBody = query<HTMLElement>('[data-rows]');
  const rowsNote = query<HTMLElement>('[data-rows-note]');
  const fileInput = query<HTMLInputElement>('[data-input="file"]');
  const resetButton = query<HTMLButtonElement>('[data-action="reset"]');
  const dropZone = query<HTMLElement>('[data-drop-zone]');
  const runLinks = query<HTMLElement>('[data-run-links]');

  let current: ProcessResult | null = null;

  // 同じ文面をもう一度出したときも読み上げられるよう、いったん空にしてから書き込む
  let statusTimer: number | undefined;
  const setStatus = (message: string, isError = false, after?: () => void) => {
    window.clearTimeout(statusTimer);
    status.textContent = '';
    status.classList.toggle('is-error', isError);
    statusTimer = window.setTimeout(() => {
      status.textContent = message;
      after?.();
    }, 50);
  };

  const setFilter = (filter: Filter) => {
    const input = document.querySelector<HTMLInputElement>(`input[name="row-filter"][value="${filter}"]`);
    if (input) input.checked = true;
  };

  const currentFilter = (): Filter =>
    (document.querySelector<HTMLInputElement>('input[name="row-filter"]:checked')?.value as Filter) ?? 'all';

  const renderRows = () => {
    if (!current) return;
    const filter = currentFilter();
    const rows = current.rows.filter((r) => matchesFilter(r, filter));
    const shown = rows.slice(0, MAX_RENDERED_ROWS);
    rowsBody.replaceChildren(
      ...shown.map((row) =>
        el('tr', {}, [
          labeled(el('td', { className: 'num', text: String(row.rowNumber) }), '行'),
          labeled(
            el('td', {}, [
              el('span', { className: `status-pill status-pill--${row.status}`, text: STATUS_LABEL[row.status] }),
            ]),
            '判定',
          ),
          labeled(el('td', { text: row.values.id }), '申込ID'),
          labeled(el('td', { text: row.values.name }), '氏名'),
          labeled(el('td', { text: row.values.course }), 'コース'),
          labeled(el('td', {}, [renderDetails(row)]), '理由・整形内容'),
        ]),
      ),
    );
    if (rows.length === 0) {
      rowsBody.replaceChildren(
        el('tr', {}, [Object.assign(el('td', { text: '該当する行はありません。' }), { colSpan: 6 })]),
      );
    }
    rowsNote.textContent =
      rows.length > shown.length
        ? `${rows.length} 行のうち先頭 ${shown.length} 行を表示しています。すべての行は判定結果CSVで確認できます。`
        : `${rows.length} 行を表示しています。`;
  };

  const render = (result: ProcessResult, sourceLabel: string) => {
    current = result;
    const { counts } = result;
    const stat = (label: string, value: number) =>
      el('li', {}, [
        el('span', { className: 'stat-label', text: label }),
        el('span', { className: 'stat-value', text: value.toLocaleString('ja-JP') }),
      ]);
    stats.replaceChildren(
      stat('入力件数', counts.total),
      stat('有効', counts.valid),
      stat('重複', counts.duplicate),
      stat('エラー', counts.error),
      stat('整形した行', counts.changedRows),
    );

    const noteItems = [
      `読み込み元: ${sourceLabel}`,
      `入力件数 ${counts.total} = 有効 ${counts.valid} + 重複 ${counts.duplicate} + エラー ${counts.error}`,
    ];
    if (result.skippedBlankRows.length > 0) {
      noteItems.push(`空行として読み飛ばした行: ${result.skippedBlankRows.join('、')}行目`);
    }
    if (result.ignoredHeaders.length > 0) {
      noteItems.push(`使用しなかった列: ${result.ignoredHeaders.join('、')}`);
    }
    notes.replaceChildren(...noteItems.map((text) => el('li', { text })));

    byCourse.replaceChildren(
      ...result.byCourse.map((c) =>
        el('tr', {}, [
          el('td', { text: c.course }),
          el('td', { className: 'num', text: String(c.applications) }),
          el('td', { className: 'num', text: String(c.people) }),
        ]),
      ),
      el('tr', { className: 'total-row' }, [
        el('td', { text: '合計' }),
        el('td', { className: 'num', text: String(result.byCourse.reduce((s, c) => s + c.applications, 0)) }),
        el('td', { className: 'num', text: String(result.byCourse.reduce((s, c) => s + c.people, 0)) }),
      ]),
    );
    byDate.replaceChildren(
      ...(result.byDate.length > 0
        ? result.byDate.map((d) =>
            el('tr', {}, [el('td', { text: d.date }), el('td', { className: 'num', text: String(d.applications) })]),
          )
        : [el('tr', {}, [Object.assign(el('td', { text: '有効な申込がありません。' }), { colSpan: 2 })])]),
    );

    renderRows();
    results.hidden = false;
    resetButton.disabled = false;
  };

  const runText = (text: string, sourceLabel: string) => {
    const result = processApplicationsCsv(text);
    if (!result.ok) {
      current = null;
      results.hidden = true;
      runLinks.hidden = true;
      resetButton.disabled = false;
      setStatus(`読み込めませんでした: ${result.message}`, true);
      return;
    }
    render(result, sourceLabel);
    runLinks.hidden = false;
    setStatus(
      `処理が完了しました。${result.counts.total} 件（有効 ${result.counts.valid}・重複 ${result.counts.duplicate}・エラー ${result.counts.error}）。`,
      false,
      // 完了の知らせと結果へのリンクが画面の外にあるときだけ、見える位置まで少し動かす（大きく飛ばさない）
      () => runLinks.scrollIntoView({ block: 'nearest' }),
    );
  };

  const runFile = async (file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      setStatus('ファイルが大きすぎます（5MB まで）。', true);
      return;
    }
    try {
      const { text, encoding } = decodeCsvBytes(new Uint8Array(await file.arrayBuffer()));
      runText(text, `${file.name}（${encoding === 'utf-8' ? 'UTF-8' : 'Shift_JIS'}）`);
    } catch {
      setStatus('ファイルを読み込めませんでした。', true);
    }
  };

  const reset = () => {
    current = null;
    fileInput.value = '';
    results.hidden = true;
    stats.replaceChildren();
    notes.replaceChildren();
    byCourse.replaceChildren();
    byDate.replaceChildren();
    rowsBody.replaceChildren();
    rowsNote.textContent = '';
    setFilter('all');
    runLinks.hidden = true;
    resetButton.disabled = true;
    setStatus('初期化しました。');
  };

  document.addEventListener('click', (event) => {
    const target = (event.target as Element).closest<HTMLElement>('[data-action]');
    if (!target) return;
    switch (target.dataset.action) {
      case 'sample':
        runText(sampleCsv, 'サンプルCSV（架空データ）');
        break;
      case 'download-sample':
        download('sample-applications.csv', `\uFEFF${sampleCsv}`);
        break;
      case 'reset':
        reset();
        break;
      case 'export-clean':
        if (current) download('applications-clean.csv', buildCleanCsv(current));
        break;
      case 'export-report':
        if (current) download('applications-report.csv', buildReportCsv(current));
        break;
      case 'show-errors':
        // リンク先（行ごとの判定）への移動はブラウザに任せ、表示する行だけエラーに絞る
        setFilter('error');
        renderRows();
        break;
    }
  });

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) void runFile(file);
  });

  document.querySelectorAll<HTMLInputElement>('input[name="row-filter"]').forEach((input) => {
    input.addEventListener('change', renderRows);
  });

  dropZone.addEventListener('dragover', (event) => {
    event.preventDefault();
    dropZone.classList.add('is-dragover');
  });
  dropZone.addEventListener('dragleave', (event) => {
    if (!dropZone.contains(event.relatedTarget as Node | null)) dropZone.classList.remove('is-dragover');
  });
  dropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    dropZone.classList.remove('is-dragover');
    const file = event.dataTransfer?.files[0];
    if (file) void runFile(file);
  });

  // トップの「申込CSVで試す」などから ?sample=1&filter=warning で開いたときは、サンプルを読み込んだ状態にする
  const params = new URLSearchParams(location.search);
  const filter = params.get('filter');
  if (isFilter(filter)) setFilter(filter);
  if (params.get('sample') === '1') runText(sampleCsv, 'サンプルCSV（架空データ）');
}
