/**
 * 作品ごとのドット絵キャラクター（public/sprites/ の 32×32 透過 PNG）。
 * 表示は必ず 32 の整数倍・最近傍補間（image-rendering: pixelated）にする。
 * motif はキャラクターが持っている物の説明（作品の内容の説明ではない）。
 */
export interface Sprite {
  file: string;
  animal: string;
  motif: string;
}

export const SPRITES: Record<string, Sprite> = {
  'bdz-rx55-linux-research': { file: '13-raccoon.png', animal: 'アライグマ', motif: 'アンテナの付いた受信機' },
  'mushiking-gba-drop-research': { file: '12-ladybird.png', animal: 'テントウムシ', motif: '棒グラフのボード' },
  'gbc-romhack-toolchain': { file: '01-hermit-crab.png', animal: 'ヤドカリ', motif: 'カートリッジの殻' },
  'ouchi-os': { file: '02-hamster.png', animal: 'ハムスター', motif: '食材の入った買い物かご' },
  'speaker-diarization-script': { file: '03-whale.png', animal: 'クジラ', motif: '音声波形を映すヘッドホン' },
  'csv-application-checker': { file: '04-frog.png', animal: 'カエル', motif: 'チェックマークの端末' },
  'local-llm-memory-guard': { file: '05-owl.png', animal: 'フクロウ', motif: 'チップの形のメガネ' },
  'etyping-keystroke-stats': { file: '06-fox.png', animal: 'キツネ', motif: '右矢印のキー' },
  'slide-headings-ja': { file: '07-octopus.png', animal: 'タコ', motif: 'コマンドを打つ端末' },
  'gadget-case-cad': { file: '08-armadillo.png', animal: 'アルマジロ', motif: 'ケースの留め具が付いた甲羅' },
  'reception-checkin-system': { file: '09-bee.png', animal: 'ハチ', motif: '受付用の二次元コード（飾り）' },
  'work-programming-textbook': { file: '10-penguin.png', animal: 'ペンギン', motif: '開いた教材' },
  'work-regional-website': { file: '11-cat.png', animal: 'ネコ', motif: '地球のマーク入りのPC' },
};

/** 一覧の「開いたとき」の色（キャラクターごとの差し色。面と線にだけ使い、文字色には使わない） */
export const SPRITE_TONES: Record<string, string> = {
  'bdz-rx55-linux-research': '#59dbbd',
  'mushiking-gba-drop-research': '#ff9180',
  'gbc-romhack-toolchain': '#ca94ff',
  'ouchi-os': '#ffbf63',
  'speaker-diarization-script': '#5fd7ff',
  'csv-application-checker': '#70fba4',
  'local-llm-memory-guard': '#d19aff',
  'etyping-keystroke-stats': '#ffab50',
  'slide-headings-ja': '#ff8cda',
  'gadget-case-cad': '#46eed7',
  'reception-checkin-system': '#ffe36e',
  'work-programming-textbook': '#7faaff',
  'work-regional-website': '#efb9ff',
};

export function spriteOf(workId: string): Sprite {
  const sprite = SPRITES[workId];
  if (!sprite) throw new Error(`sprites: ${workId} のキャラクターがありません`);
  return sprite;
}
