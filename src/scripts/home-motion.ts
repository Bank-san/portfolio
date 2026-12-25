import { claimFirstBoot } from '../lib/boot';
// CSS だけでも内容と選択は使える。演出は視界にあるときだけ、一度ずつ。
const stage = document.querySelector<HTMLElement>('.stage');
if (stage) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...stage.querySelectorAll<HTMLElement>('.feat')];
  const replay = stage.querySelector<HTMLButtonElement>('[data-boot-replay]');
  let booting = false;
  let autoCancelled = document.hidden;
  const setBooting = (value: boolean) => {
    booting = value;
    replay?.setAttribute('aria-disabled', String(value));
    replay?.setAttribute('aria-label', value ? '作品の起動演出を再生中' : 'カートリッジを装着して作品を起動する演出をもう一度見る');
  };
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, delay: number) => {
    const timer = setTimeout(() => { timers.delete(timer); fn(); }, delay);
    timers.add(timer);
  };
  const play = (card: HTMLElement) => {
    if (reduced.matches || document.hidden || card.classList.contains('is-playing')) return;
    card.classList.add('is-playing');
    later(() => card.classList.remove('is-playing'), 1900);
  };
  const boot = () => {
    if (reduced.matches || document.hidden || booting) return;
    setBooting(true);
    stage.classList.add('is-booting');
    cards.forEach((card, i) => later(() => play(card), 860 + i * 120));
    later(() => { stage.classList.remove('is-booting'); setBooting(false); }, 2200);
  };
  // 自動起動は短い一度だけ。保存拒否・遅い読込・復元・画面外では待たず静止。
  const automatic = () => {
    const module = stage.querySelector('.boot-module');
    const box = module?.getBoundingClientRect();
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (autoCancelled || location.hash || scrollY > 8 || document.hidden || performance.now() > 1200 ||
        navigation?.type === 'back_forward' || stage.dataset.interacted || !box ||
        box.top < 0 || box.bottom > innerHeight) return;
    try {
      if (!claimFirstBoot(localStorage)) return;
    } catch { return; }
    if (reduced.matches) return;
    setBooting(true);
    stage.classList.add('is-booting', 'is-intro');
    later(() => { stage.classList.remove('is-booting', 'is-intro'); setBooting(false); }, 1300);
  };
  requestAnimationFrame(automatic);
  if (replay) {
    replay.hidden = reduced.matches;
    replay.addEventListener('click', boot);
  }
  // 日常の操作は各カードにつき一度、枠の局所的な点灯だけ。
  const greeted = new WeakSet<HTMLElement>();
  cards.forEach((card) => {
    const greet = () => {
      if (reduced.matches || greeted.has(card) || booting) return;
      greeted.add(card);
      card.classList.add('is-greeted');
      later(() => card.classList.remove('is-greeted'), 240);
    };
    card.addEventListener('pointerenter', greet);
    card.addEventListener('focusin', greet);
  });
  const stop = () => {
    timers.forEach(clearTimeout); timers.clear();
    stage.classList.remove('is-booting', 'is-intro');
    setBooting(false);
    stage.querySelectorAll('.is-playing,.is-greeted').forEach((el) => el.classList.remove('is-playing', 'is-greeted'));
  };
  reduced.addEventListener?.('change', () => {
    if (reduced.matches) stop();
    if (replay) replay.hidden = reduced.matches;
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { autoCancelled = true; stop(); } });
  addEventListener('pagehide', stop);
  ['scroll', 'pointerdown', 'keydown'].forEach(type => addEventListener(type, () => { if (stage.classList.contains('is-intro')) stop(); }, { passive: true }));
}
