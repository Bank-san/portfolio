/** Claim before playing; denied or ineffective storage always leaves a still circuit. */
export function claimCircuit(storage: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  const key = 'bank-san-home-circuit-seen';
  try {
    if (storage.getItem(key) === 'true') return false;
    storage.setItem(key, 'true');
    return storage.getItem(key) === 'true';
  } catch { return false; }
}
