// LANTERNLIGHT — inventory.js
// Strip inventaris di bawah layar: dua objek (atau lebih) yang dibawa Mara.
// Klik item untuk memilihnya (lalu klik hotspot untuk memakai), klik lagi
// untuk melepas. Item terpilih digambar dengan bingkai emas + nama.

import { ITEM_DEFS } from './config.js';
import { hasItem } from './state.js';

export const STRIP = { x: 340, y: 648, w: 600, h: 56, slot: 64, gap: 10 };

export function stripSlots(state) {
  // slot mengikuti urutan item diperoleh; maksimal 6 slot terlihat
  return state.inventory.slice(0, 6).map((id, i) => ({
    id, x: STRIP.x + i * (STRIP.slot + STRIP.gap), y: STRIP.y, size: STRIP.slot,
  }));
}

export function slotAt(state, px, py) {
  for (const s of stripSlots(state)) {
    if (px >= s.x && px <= s.x + s.size && py >= s.y && py <= s.y + s.size) return s.id;
  }
  return null;
}

export function drawItemIcon(ctx, id, x, y, size) {
  // Ikon digambar kode (bukan gambar luar): kunci, kaleng, kait, stoples, bagan.
  const c = x + size / 2, cy = y + size / 2;
  ctx.save();
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (id === 'brassKey') {
    ctx.strokeStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(c - 8, cy - 6, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c, cy - 2); ctx.lineTo(c + 16, cy + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c + 10, cy + 4); ctx.lineTo(c + 14, cy + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c + 14, cy + 2); ctx.lineTo(c + 18, cy + 10); ctx.stroke();
  } else if (id === 'oilCan') {
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(c - 12, cy - 4, 24, 16);
    ctx.strokeStyle = '#d9a441';
    ctx.beginPath(); ctx.moveTo(c + 12, cy); ctx.lineTo(c + 20, cy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c - 12, cy - 4); ctx.lineTo(c - 16, cy - 14); ctx.stroke();
  } else if (id === 'fishHook') {
    ctx.strokeStyle = '#c8ccd4';
    ctx.beginPath(); ctx.arc(c + 2, cy + 2, 10, -0.4, Math.PI * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c + 2, cy - 16); ctx.lineTo(c + 2, cy - 8); ctx.stroke();
  } else if (id === 'fireflyJar') {
    ctx.strokeStyle = '#c8a24a';
    ctx.strokeRect(c - 11, cy - 12, 22, 26);
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath(); ctx.arc(c - 4, cy - 2, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c + 5, cy + 5, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c + 2, cy - 7, 2.2, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'starChart' || id === 'tideChart') {
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(c - 12, cy - 14, 24, 28);
    ctx.strokeStyle = '#8a6420';
    ctx.strokeRect(c - 12, cy - 14, 24, 28);
    ctx.fillStyle = '#2b4a7a';
    ctx.beginPath(); ctx.arc(c - 4, cy - 4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c + 5, cy + 2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(c, cy + 8, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(c, cy, 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawStrip(ctx, state, t) {
  const { x, y, w, h } = STRIP;
  ctx.fillStyle = 'rgba(10, 14, 34, 0.88)';
  ctx.fillRect(x - 14, y - 8, w + 28, h + 16);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 14, y - 8, w + 28, h + 16);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '11px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS MARA', x - 8, y - 12 + 0); // label di atas strip
  for (const s of stripSlots(state)) {
    const sel = state.selected === s.id;
    ctx.fillStyle = sel ? 'rgba(217,164,65,0.30)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(s.x, s.y, s.size, s.size);
    ctx.strokeStyle = sel ? '#ffd97a' : '#5a6a8a';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.strokeRect(s.x, s.y, s.size, s.size);
    drawItemIcon(ctx, s.id, s.x, s.y, s.size);
    if (sel) {
      ctx.fillStyle = '#ffd97a';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_DEFS[s.id].name, s.x + s.size / 2, s.y - 12);
      ctx.textAlign = 'left';
    }
  }
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#5a6a8a';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Tas kosong — bicara dengan Master Olan.', x + 10, y + 34);
  }
  // kebaikan & teka-teki (ingatan pelabuhan) di kanan strip
  ctx.fillStyle = '#8fe388';
  ctx.font = '12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`♥ KEBAIKAN ${state.kindness}   ·   TEKA-TEKI ${state.puzzlesSolved}`, x + w + 40, y + 34);
}

export { hasItem };
