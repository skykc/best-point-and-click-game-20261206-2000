// LANTERNLIGHT — input.js
// Pointer + kursor yang menjawab: hotspot di bawah kursor menampilkan
// label + kata kerja, kursor berubah jadi tangan, dan klik = jalan lalu
// pakai (walk + use sekaligus — tanpa menunggu dua langkah).
// Keyboard: J jurnal, M suara, Spasi/Enter lanjut dialog, Esc tutup.

import { HOTSPOTS } from './story.js';
import { hasFlag } from './state.js';
import { isTaken } from './scenes.js';

export function makeInput(canvas, hooks) {
  const input = {
    mx: -1, my: -1, hover: null, down: false,
  };

  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (1280 / r.width), y: (e.clientY - r.top) * (720 / r.height) };
  }

  function hotspotAt(state, x, y) {
    let best = null; let bestD = 1e9;
    for (const h of HOTSPOTS) {
      if (h.scene !== state.scene) continue;
      if (h.when && !h.when.every((f) => hasFlag(state, f))) continue;
      if (isTaken(state, h)) continue;
      const d = Math.hypot(x - h.x, y - h.y);
      if (d < h.r + 14 && d < bestD) { best = h; bestD = d; }
    }
    return best;
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toGame(e);
    input.mx = p.x; input.my = p.y;
    if (hooks.onMove) hooks.onMove(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (e) => {
    input.down = true;
    const p = toGame(e);
    if (hooks.onClick) hooks.onClick(p.x, p.y);
  });
  canvas.addEventListener('pointerup', () => { input.down = false; });
  canvas.addEventListener('pointerleave', () => { input.mx = -1; input.my = -1; });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'j' || e.key === 'J') { if (hooks.onJournal) hooks.onJournal(); }
    else if (e.key === 'm' || e.key === 'M') { if (hooks.onMute) hooks.onMute(); }
    else if (e.key === ' ' || e.key === 'Enter') { if (hooks.onAdvance) hooks.onAdvance(); e.preventDefault(); }
    else if (e.key === 'Escape') { if (hooks.onEscape) hooks.onEscape(); }
  });

  input.hotspotAt = hotspotAt;
  return input;
}
