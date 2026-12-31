import { claimCircuit } from '../lib/home-circuit';
const circuits = [...document.querySelectorAll<SVGElement>('.home-circuit')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if (circuits.length) {
  const stop = () => circuits.forEach(circuit => circuit.classList.remove('circuit-playing'));
  reduced.addEventListener('change', () => { if (reduced.matches) stop(); });
  addEventListener('pagehide', stop);
  circuits.forEach(circuit => circuit.addEventListener('animationend', stop));
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.find(entry => entry.isIntersecting);
    if (!visible || document.visibilityState !== 'visible') return;
    observer.disconnect();
    let play = false;
    try { play = claimCircuit(localStorage); } catch { /* static when storage cannot be accessed */ }
    if (play && !reduced.matches) visible.target.classList.add('circuit-playing');
  });
  circuits.forEach(circuit => observer.observe(circuit));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') circuits.forEach(circuit => { observer.unobserve(circuit); observer.observe(circuit); });
  });
}
