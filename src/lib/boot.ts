/** 自動起動の権利を保存してから返す。保存できない場合は静止を選ぶ。 */
export function claimFirstBoot(storage: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  const key = 'bank-san-boot-seen';
  try {
    if (storage.getItem(key) === 'true') return false;
    storage.setItem(key, 'true');
    return storage.getItem(key) === 'true';
  } catch { return false; }
}
