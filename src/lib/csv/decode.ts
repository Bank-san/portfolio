export type DetectedEncoding = 'utf-8' | 'shift_jis';

export interface DecodedText {
  text: string;
  encoding: DetectedEncoding;
}

/**
 * CSV ファイルのバイト列を文字列に変換する。
 * まず UTF-8 として厳密に解釈し、失敗した場合は Shift_JIS（Excel の日本語 CSV で多い）として解釈する。
 */
export function decodeCsvBytes(bytes: Uint8Array): DecodedText {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { text, encoding: 'utf-8' };
  } catch {
    const text = new TextDecoder('shift_jis').decode(bytes);
    return { text, encoding: 'shift_jis' };
  }
}
