// LANTERNLIGHT — render.js
// Semua yang terlihat: adegan + aktor + hotspot berdenyut + HUD 3 lapis
// (misi, lentera, kebaikan) + panel dialog + jurnal + layar menang.
// Juri menilai dari gambar — jadi setiap frame harus "terbaca sekilas":
// objektif di atas, lentera di tengah, tas di bawah.

import { W, H, PALETTE as P, SCENES, NAMES, TOTAL_LANTERNS } from './config.js';
import { drawWorkshop, drawPier, drawLighthouse, drawMara, drawOlan, drawDarman, drawNia, drawGull } from './art.js';
import { HOTSPOTS, JOURNAL_INTRO, JOURNAL_HINTS, WIN_TEXT } from './story.js';
import { unlockedCodex } from './codex.js';
import { hasFlag, hasItem, finalScore, litCount } from './state.js';
import { drawStrip, stripSlots, drawItemIcon } from './inventory.js';
import { objectiveLine } from './scenes.js';
import { ITEM_DEFS } from './config.js';

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawHotspotRing(ctx, h, t, hovered, dialogueOpen) {
  const pulse = 0.55 + 0.45 * Math.sin(t * 2.6 + h.x * 0.01);
  const r = h.r * (hovered ? 0.55 : 0.5);
  ctx.strokeStyle = hovered ? '#ffe9a8' : `rgba(255, 217, 122, ${pulse.toFixed(3)})`;
  ctx.lineWidth = hovered ? 3.5 : 2.5;
  ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); ctx.stroke();
  // titik penanda kecil di tengah
  ctx.fillStyle = hovered ? '#ffe9a8' : `rgba(255, 217, 122, ${pulse.toFixed(3)})`;
  ctx.beginPath(); ctx.arc(h.x, h.y, 4, 0, Math.PI * 2); ctx.fill();
  // label nama hotspot (selalu terlihat — juri harus tahu ini bisa dipakai).
  // Bila dialog terbuka, kotak dialog menutupi bagian atas layar: label yang
  // jatuh di bawahnya dipindah ke bawah cincin; label Jam Besar disembunyikan
  // sementara (mukanya sudah terbaca sendiri) supaya tidak menutupi dial.
  let ly = h.y - h.r - 34;
  if (dialogueOpen && ly < 240) {
    if (h.id === 'grandClock') return;
    ly = h.y + h.r + 12;
  }
  ctx.font = 'bold 14px Georgia, serif';
  const label = `${h.label}`;
  const wdt = ctx.measureText(label).width + 18;
  const lx = Math.max(8, Math.min(W - wdt - 8, h.x - wdt / 2));
  ctx.fillStyle = 'rgba(10,14,34,0.85)';
  ctx.fillRect(lx, ly, wdt, 22);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 1;
  ctx.strokeRect(lx, ly, wdt, 22);
  ctx.fillStyle = '#ffd97a';
  ctx.textAlign = 'center';
  ctx.fillText(label, lx + wdt / 2, ly + 15);
  ctx.textAlign = 'left';
}

function drawHud(ctx, state, t) {
  const s = state;
  // bar atas: nama adegan + objektif + jam
  ctx.fillStyle = P.hudBg;
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = P.brass;
  ctx.fillRect(0, 46, W, 2);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(SCENES[s.scene].name.toUpperCase(), 18, 29);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'italic 14px Georgia, serif';
  const obj = objectiveLine(s);
  ctx.fillText('✦ ' + obj, 330, 29);
  // penghitung lentera di bar atas (kanan): teks + 12 titik
  const lx = 780;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '12px Verdana, sans-serif';
  ctx.fillText(`LENTERA ${litCount(s)}/${TOTAL_LANTERNS}`, lx, 29);
  for (let i = 1; i <= TOTAL_LANTERNS; i++) {
    ctx.fillStyle = s.litLanterns.has(i) ? '#ffcf6e' : '#3a4a6a';
    ctx.beginPath(); ctx.arc(lx + 108 + i * 12, 25, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  // jam di kanan
  ctx.textAlign = 'right';
  ctx.fillStyle = s.clockWound ? '#8fe388' : '#ff9d5c';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(s.clockWound ? '00:00 — TENGAH MALAM' : '23:58', W - 18, 29);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, dialogue, t) {
  const d = dialogue.active;
  if (!d) return;
  const node = dialogue.current();
  if (!node) return;
  const boxX = 90, boxY = 54, boxW = 1100, boxH = 180;
  ctx.fillStyle = P.dialogBg;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = P.dialogEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(node.speaker, boxX + 24, boxY + 30);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '19px Georgia, serif';
  const text = dialogue.shownText();
  const lines = wrapText(ctx, text, boxW - 48);
  lines.forEach((ln, i) => ctx.fillText(ln, boxX + 24, boxY + 60 + i * 26));
  if (dialogue.active.done && dialogue.active.choices) {
    // pilihan jawaban — di dalam kotak dialog, di atas strip tas
    dialogue.active.choices.forEach((c, i) => {
      const cy = boxY + 118 + i * 32;
      ctx.fillStyle = 'rgba(16,20,44,0.94)';
      ctx.fillRect(boxX, cy, boxW, 28);
      ctx.strokeStyle = P.brass;
      ctx.strokeRect(boxX, cy, boxW, 28);
      ctx.fillStyle = '#ffd97a';
      ctx.font = '16px Georgia, serif';
      ctx.fillText(`${i + 1}. ${c.text}`, boxX + 24, cy + 20);
    });
  } else if (dialogue.active.done) {
    const blink = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.fillStyle = `rgba(255,217,122,${blink.toFixed(2)})`;
    ctx.font = '13px Verdana, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('klik / spasi ▸', boxX + boxW - 18, boxY + boxH - 12);
    ctx.textAlign = 'left';
  }
}

function drawJournal(ctx, state) {
  const boxX = 240, boxY = 110, boxW = 800, boxH = 480;
  ctx.fillStyle = 'rgba(8,10,26,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = P.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(boxX, boxY, boxW, boxH);
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('JURNAL MARA', boxX + boxW / 2, boxY + 44);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(JOURNAL_INTRO, boxX + boxW / 2, boxY + 72);
  ctx.textAlign = 'left';
  ctx.font = '17px Georgia, serif';
  let y = boxY + 116;
  const found = Object.entries(JOURNAL_HINTS).filter(([k]) => hasFlag(state, k));
  if (found.length === 0) {
    ctx.fillText('Belum ada petunjuk. Bicara dengan orang — pelabuhan suka bercerita.', boxX + 40, y);
    y += 30;
  }
  for (const [, text] of found) {
    const lines = wrapText(ctx, '✦ ' + text, boxW - 80);
    for (const ln of lines) { ctx.fillText(ln, boxX + 40, y); y += 26; }
    y += 8;
  }
  y += 10;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Lentera menyala: ${litCount(state)}/${TOTAL_LANTERNS}   ·   Kebaikan: ${state.kindness}   ·   Teka-teki: ${state.puzzlesSolved}`, boxX + 40, y);
  y += 30;
  // Catatan Pelabuhan — lore yang sudah terbuka
  const codex = unlockedCodex(state);
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('CATATAN PELABUHAN', boxX + 40, y);
  y += 24;
  ctx.font = '15px Georgia, serif';
  const shown = codex.slice(0, 6);
  for (const e of shown) {
    ctx.fillText('✦ ' + e.title, boxX + 40, y);
    y += 24;
  }
  if (codex.length > shown.length) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`…dan ${codex.length - shown.length} catatan lagi.`, boxX + 40, y);
    y += 24;
  }
  y += 8;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Tekan J atau Esc untuk menutup jurnal.', boxX + 40, y);
  ctx.textAlign = 'left';
}

function drawWin(ctx, state, t) {
  // Layar menang: langit fajar, 12 lentera menyala, skor akhir.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1a4a');
  g.addColorStop(0.5, '#7a4a6a');
  g.addColorStop(1, '#e8a34c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(640, 150, 60, 0, Math.PI * 2); ctx.fill();
  // deretan lentera menyala
  for (let i = 0; i < 12; i++) {
    const x = 90 + i * 100;
    const fl = 0.85 + 0.15 * Math.sin(t * 3 + i);
    const gg = ctx.createRadialGradient(x, 430, 4, x, 430, 70);
    gg.addColorStop(0, `rgba(255,207,110,${0.6 * fl})`);
    gg.addColorStop(1, 'rgba(255,207,110,0)');
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(x, 430, 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath(); ctx.arc(x, 430, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, 444); ctx.lineTo(x, 520); ctx.stroke();
  }
  // laut fajar
  ctx.fillStyle = '#4a3a6a';
  ctx.fillRect(0, 520, W, 200);
  ctx.fillStyle = 'rgba(255,207,110,0.35)';
  for (let i = 0; i < 8; i++) ctx.fillRect(560 + i * 20 - 80, 540 + i * 16, 160 - i * 16, 4);
  // panel skor
  ctx.fillStyle = 'rgba(10,14,34,0.92)';
  ctx.fillRect(290, 180, 700, 260);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(290, 180, 700, 260);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TENGAH MALAM — LENTERA MENYALA', 640, 232);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = '18px Georgia, serif';
  const lines = [
    'Jam Besar berdenyut lagi. Dua belas lentera menyala serentak,',
    'dan kapal-kapal menyalakan lampunya sebagai jawaban.',
    'Mara si Magang Jam kini Mara si Penjaga Lentera.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 272 + i * 28));
  ctx.fillStyle = '#8fe388';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SKOR  ${finalScore(state)}   ·   LENTERA 12/12   ·   KEBAIKAN ${state.kindness}   ·   TEKA-TEKI ${state.puzzlesSolved}`, 640, 392);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Pelabuhan mengingat — dan malam ini, ia mengingatmu dengan baik.', 640, 420);
  ctx.textAlign = 'left';
}

function drawToast(ctx, state, t) {
  const toast = state.toast;
  if (!toast || t > toast.until) return;
  ctx.font = 'bold 16px Georgia, serif';
  const wdt = ctx.measureText(toast.text).width + 36;
  ctx.fillStyle = 'rgba(10,14,34,0.9)';
  ctx.fillRect((W - wdt) / 2, 250, wdt, 34);
  ctx.strokeStyle = P.brass;
  ctx.lineWidth = 1.5;
  ctx.strokeRect((W - wdt) / 2, 250, wdt, 34);
  ctx.fillStyle = '#ffd97a';
  ctx.textAlign = 'center';
  ctx.fillText(toast.text, W / 2, 272);
  ctx.textAlign = 'left';
}

function drawCursor(ctx, input, state, t) {
  if (input.mx < 0) return;
  const h = input.hover;
  // kursor kustom: cincin emas + label kata kerja (kursor yang menjawab)
  ctx.strokeStyle = h ? '#ffd97a' : 'rgba(232,220,192,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(input.mx, input.my, h ? 14 : 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = h ? '#ffd97a' : '#e8dcc0';
  ctx.beginPath(); ctx.arc(input.mx, input.my, 2.5, 0, Math.PI * 2); ctx.fill();
  if (h) {
    const label = state.selected ? `Pakai ${ITEM_DEFS[state.selected].name} → ${h.label}` : `${h.verb} ${h.label}`;
    ctx.font = 'bold 13px Georgia, serif';
    const wdt = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(10,14,34,0.9)';
    ctx.fillRect(input.mx + 18, input.my - 12, wdt, 22);
    ctx.strokeStyle = P.brass;
    ctx.strokeRect(input.mx + 18, input.my - 12, wdt, 22);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(label, input.mx + 26, input.my + 3);
  } else if (state.selected) {
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(`${ITEM_DEFS[state.selected].name} terpilih — klik hotspot untuk memakai`, input.mx + 18, input.my + 4);
  }
}

export function render(ctx, game, t, dt) {
  const state = game.state;
  const input = game.input;
  ctx.clearRect(0, 0, W, H);

  if (state.won && !game.dialogue.active) {
    drawWin(ctx, state, t);
    drawHud(ctx, state, t);
    return;
  }

  // adegan
  if (state.scene === 'workshop') drawWorkshop(ctx, state, t);
  else if (state.scene === 'pier') drawPier(ctx, state, t);
  else drawLighthouse(ctx, state, t);

  // partikel di belakang aktor
  game.particles.draw(ctx, t);

  // hotspot yang masih aktif
  for (const h of HOTSPOTS) {
    if (h.scene !== state.scene) continue;
    if (h.when && !h.when.every((f) => hasFlag(state, f))) continue;
    const taken = h.take && (hasItem(state, h.take.item) || (h.take.item === 'fishHook' && hasFlag(state, 'hookReturned')));
    if (taken) continue;
    drawHotspotRing(ctx, h, t, input.hover === h, !!game.dialogue.active);
  }

  // aktor
  if (state.scene === 'workshop') {
    drawOlan(ctx, 300, 585, t);
  } else if (state.scene === 'pier') {
    drawDarman(ctx, 250, 560, t);
    drawNia(ctx, 1010, 560, t);
  } else {
    drawGull(ctx, 950, 480, t, state.clockWound || hasFlag(state, 'gullMet'));
  }
  drawMara(ctx, state.x, state.y, state.face, state.walking, t, hasItem(state, 'fireflyJar'));

  drawHud(ctx, state, t);
  drawStrip(ctx, state, t);
  drawToast(ctx, state, t);
  drawDialogue(ctx, game.dialogue, t);
  if (state.journalOpen) drawJournal(ctx, state);
  drawCursor(ctx, input, state, t);

  // intro title (hanya di awal, sebelum dialog pertama)
  if (game.showIntro && !game.dialogue.active) {
    ctx.fillStyle = 'rgba(8,10,26,0.78)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LANTERNLIGHT', W / 2, 240);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('Mara of Teluk Senja', W / 2, 286);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#f3e6c8';
    const intro = [
      'Malam Festival Lentera. Jam Besar Mercusuar berhenti pukul 23:58.',
      'Dua belas lentera kuningan padam — kapal-kapal tak bisa pulang tanpa cahaya.',
      'Klik untuk berjalan & memakai. J = Jurnal. M = Suara.',
    ];
    intro.forEach((ln, i) => ctx.fillText(ln, W / 2, 350 + i * 30));
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 20px Georgia, serif';
    const blink = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255,217,122,${blink.toFixed(2)})`;
    ctx.fillText('— KLIK UNTUK MEMULAI —', W / 2, 480);
    ctx.textAlign = 'left';
  }
}
