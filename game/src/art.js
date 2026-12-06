// LANTERNLIGHT — art.js
// Semua gambar dilukis dengan kode (canvas 2D), tanpa aset luar —
// "adegan lukis" yang diminta juri, digambar ulang tiap frame supaya
// cahaya lentera, kunang-kunang, dan laut bisa bergerak.
// Arah seni "Senja Indigo": langit biru-tinta, jendela kuning hangat,
// syal merah Mara satu-satunya merah dingin di layar.
//
// RNG ber-seed supaya screenshot deterministik: bintang dan kunang-kunang
// selalu di tempat yang sama pada seed yang sama.

import { W, H, PALETTE as P } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bintang-bintang yang sama di setiap adegan luar (seed tetap).
const starRand = mulberry32(20261206);
export const STARS = Array.from({ length: 140 }, () => ({
  x: starRand() * W, y: starRand() * 300, r: 0.6 + starRand() * 1.6, tw: starRand() * Math.PI * 2,
}));

function sky(ctx, t, horizonY) {
  const g = ctx.createLinearGradient(0, 0, 0, horizonY);
  g.addColorStop(0, P.nightTop);
  g.addColorStop(0.55, P.nightMid);
  g.addColorStop(1, P.nightLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, horizonY);
  // bintang berkelip pelan
  for (const s of STARS) {
    const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.7 + s.tw));
    ctx.fillStyle = `rgba(255,244,214,${a.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  // bulan sabit — kanan atas langit, jauh dari kotak dialog & panel HUD
  ctx.save();
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(1215, 290, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.nightTop;
  ctx.beginPath(); ctx.arc(1231, 278, 36, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function sea(ctx, y0, y1, t) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#1a2f55');
  g.addColorStop(1, P.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, W, y1 - y0);
  // kilau ombak — garis-garis yang bergerak pelan
  ctx.strokeStyle = 'rgba(120,160,220,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const y = y0 + 14 + i * 16;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 0.9 + i * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // pantulan bulan
  ctx.fillStyle = 'rgba(247,234,208,0.16)';
  for (let i = 0; i < 6; i++) {
    const wdt = 90 - i * 11;
    ctx.fillRect(1215 - wdt / 2, y0 + 10 + i * 18, wdt, 5);
  }
}

function house(ctx, x, y, w, h, lit, t, flickerSeed) {
  // rumah pelabuhan: dinding gelap, atap terakota, jendela kuning hangat
  ctx.fillStyle = '#1c2547';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#59351f';
  ctx.beginPath();
  ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, y - 34); ctx.lineTo(x + w + 8, y); ctx.closePath(); ctx.fill();
  if (lit) {
    const fl = 0.82 + 0.18 * Math.sin(t * 2.2 + flickerSeed);
    ctx.fillStyle = `rgba(255, 201, 92, ${fl.toFixed(3)})`;
    ctx.fillRect(x + w * 0.2, y + h * 0.3, 22, 28);
    ctx.fillRect(x + w * 0.62, y + h * 0.3, 22, 28);
    // semburat cahaya jendela
    const g = ctx.createRadialGradient(x + w / 2, y + h * 0.4, 4, x + w / 2, y + h * 0.4, 90);
    g.addColorStop(0, 'rgba(255,201,92,0.20)');
    g.addColorStop(1, 'rgba(255,201,92,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 60, y - 40, w + 120, h + 80);
  } else {
    ctx.fillStyle = '#0e1430';
    ctx.fillRect(x + w * 0.2, y + h * 0.3, 22, 28);
    ctx.fillRect(x + w * 0.62, y + h * 0.3, 22, 28);
  }
}

function lanternPost(ctx, x, baseY, lit, t, seed, num) {
  // tiang lentera kuningan + lampu gantung; bila menyala, cahaya berdenyut
  ctx.strokeStyle = '#3a2c18';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - 150); ctx.quadraticCurveTo(x, baseY - 172, x + 26, baseY - 168); ctx.stroke();
  ctx.fillStyle = '#2c2113';
  ctx.fillRect(x - 14, baseY - 8, 28, 10);
  const lx = x + 26, ly = baseY - 150;
  if (lit) {
    const fl = 0.9 + 0.1 * Math.sin(t * 3 + seed);
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 120);
    g.addColorStop(0, `rgba(255, 207, 110, ${0.55 * fl})`);
    g.addColorStop(1, 'rgba(255,207,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx, ly, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.lanternGlow;
    ctx.beginPath(); ctx.arc(lx, ly, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#241a10';
    ctx.beginPath(); ctx.arc(lx, ly, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a3a20';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 14, 0, Math.PI * 2); ctx.stroke();
  }
  // plat nomor kuningan
  ctx.fillStyle = P.brass;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(num), x, baseY - 178);
  ctx.textAlign = 'left';
}

function drawMara(ctx, x, y, face, walking, t, carryingGlow) {
  // Mara — siluet terbaca: mantel teal, syal merah, rambut sanggul.
  // Kaki melangkah saat walking; syal berkibar mengikuti arah.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  const step = walking ? Math.sin(t * 9) * 7 : 0;
  // bayangan
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // kaki
  ctx.strokeStyle = '#1d2b2b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + step, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6 - step, 0); ctx.stroke();
  // mantel teal
  ctx.fillStyle = P.maraCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -96); ctx.lineTo(14, -96); ctx.lineTo(20, -46); ctx.lineTo(-20, -46);
  ctx.closePath(); ctx.fill();
  // ikat pinggang kuningan
  ctx.fillStyle = P.brass;
  ctx.fillRect(-14, -62, 28, 4);
  // kepala + sanggul
  ctx.fillStyle = P.maraSkin;
  ctx.beginPath(); ctx.arc(2, -110, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.maraHair;
  ctx.beginPath(); ctx.arc(0, -114, 13.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-6, -124, 7, 0, Math.PI * 2); ctx.fill();
  // syal merah berkibar
  ctx.fillStyle = P.maraScarf;
  ctx.beginPath();
  const wave = Math.sin(t * 3.2) * 5;
  ctx.moveTo(-10, -98); ctx.lineTo(10, -98);
  ctx.lineTo(26 + wave, -88 + wave * 0.4); ctx.lineTo(10, -84); ctx.lineTo(-8, -84);
  ctx.closePath(); ctx.fill();
  // tangan memegang stoples bercahaya (bila membawa kunang-kunang)
  if (carryingGlow) {
    ctx.fillStyle = 'rgba(255,207,110,0.9)';
    ctx.beginPath(); ctx.arc(18, -72, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c8a24a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(18, -72, 9, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawOlan(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  // jubah kerja cokelat + celemek
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.moveTo(-18, -104); ctx.lineTo(18, -104); ctx.lineTo(24, -40); ctx.lineTo(-24, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a6a4f';
  ctx.fillRect(-12, -96, 24, 52);
  // kepala + janggut putih
  ctx.fillStyle = '#e8c49a';
  ctx.beginPath(); ctx.arc(0, -118, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.arc(0, -108, 13, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -104, 8, 12, 0, 0, Math.PI); ctx.fill();
  // kacamata retak
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(-6, -120, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(7, -120, 5, 0, Math.PI * 2); ctx.stroke();
  // obeng di tangan
  ctx.strokeStyle = '#c8a24a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(20, -70); ctx.lineTo(30, -52); ctx.stroke();
  ctx.restore();
}

function drawDarman(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 28, 6, 0, 0, Math.PI * 2); ctx.fill();
  // kemeja garis biru-putih
  ctx.fillStyle = '#3d5a8a';
  ctx.beginPath(); ctx.moveTo(-16, -100); ctx.lineTo(16, -100); ctx.lineTo(20, -44); ctx.lineTo(-20, -44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#dfe6f2';
  for (let i = 0; i < 3; i++) ctx.fillRect(-16, -92 + i * 16, 32, 5);
  // kepala + topi jerami
  ctx.fillStyle = '#c89a6a';
  ctx.beginPath(); ctx.arc(0, -114, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath(); ctx.ellipse(0, -124, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -126, 12, Math.PI, 0); ctx.fill();
  // joran di tangan
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(18, -70); ctx.lineTo(34, -140); ctx.stroke();
  ctx.restore();
}

function drawNia(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 28, 6, 0, 0, Math.PI * 2); ctx.fill();
  // gaun ungu + celemek tinta
  ctx.fillStyle = '#5b3a7a';
  ctx.beginPath(); ctx.moveTo(-16, -102); ctx.lineTo(16, -102); ctx.lineTo(22, -40); ctx.lineTo(-22, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8e0f2';
  ctx.fillRect(-11, -96, 22, 40);
  ctx.fillStyle = '#3a6ea5'; ctx.fillRect(-8, -88, 5, 7);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(2, -80, 5, 7);
  // kepala + syal ungu
  ctx.fillStyle = '#d9a077';
  ctx.beginPath(); ctx.arc(0, -116, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a9a';
  ctx.beginPath(); ctx.arc(0, -120, 14, Math.PI, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -128, 7, 0, Math.PI * 2); ctx.fill();
  // botol tinta di tangan
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(16, -78, 8, 12);
  ctx.restore();
}

function drawGull(ctx, x, y, t, glowing) {
  // Si Camar Kuningan — burung jam dari roda gigi, mata menyala.
  ctx.save(); ctx.translate(x, y);
  const bob = Math.sin(t * 1.4) * 3;
  ctx.translate(0, bob);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 46 - bob, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
  // tenggeran kuningan
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-26, 44); ctx.lineTo(26, 44); ctx.stroke();
  // badan kuningan
  ctx.fillStyle = '#b98a2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
  // roda gigi di dada
  ctx.strokeStyle = '#7a5a16'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 4, 12, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 0.15;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 12, 4 + Math.sin(a) * 12);
    ctx.lineTo(Math.cos(a) * 17, 4 + Math.sin(a) * 17);
    ctx.stroke();
  }
  // sayap
  ctx.fillStyle = '#8a6420';
  ctx.beginPath(); ctx.ellipse(-24, -6, 16, 8, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24, -6, 16, 8, 0.5, 0, Math.PI * 2); ctx.fill();
  // kepala + paruh
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(0, -38, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.moveTo(12, -40); ctx.lineTo(26, -36); ctx.lineTo(12, -32); ctx.closePath(); ctx.fill();
  // mata menyala
  ctx.fillStyle = glowing ? '#ffe9a8' : '#3a2c18';
  ctx.beginPath(); ctx.arc(5, -42, 4, 0, Math.PI * 2); ctx.fill();
  if (glowing) {
    const g = ctx.createRadialGradient(5, -42, 1, 5, -42, 22);
    g.addColorStop(0, 'rgba(255,233,168,0.5)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(5, -42, 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawClock(ctx, x, y, t, wound) {
  // Jam Besar Mercusuar — muka kuningan, angka romawi, jarum di 23:58
  // (atau berdenyut bila sudah diputar).
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(-8, -10, 10, 0, 0, 118);
  g.addColorStop(0, '#f3d68a');
  g.addColorStop(0.7, '#c89a3a');
  g.addColorStop(1, '#8a6420');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a4212'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const romans = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(romans[i], Math.cos(a) * 92, Math.sin(a) * 92);
  }
  ctx.textBaseline = 'alphabetic';
  // jarum: 23:58 — jarum jam nyaris XII, jarum menit di 58 (XI + 4/5)
  const tick = wound ? Math.sin(t * 6) * 0.02 : 0;
  const hourA = ((11 + 58 / 60) / 12) * Math.PI * 2 - Math.PI / 2 + tick;
  const minA = (58 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a12'; ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hourA) * 52, Math.sin(hourA) * 52); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * 82, Math.sin(minA) * 82); ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  // detak: lingkaran berdenyut bila sudah diputar
  if (wound) {
    const p = (t % 1);
    ctx.strokeStyle = `rgba(255,207,110,${(1 - p) * 0.8})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 118 + p * 22, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// ---------- ADEGAN ----------

export function drawWorkshop(ctx, state, t) {
  // interior hangat: dinding kayu, jendela malam, lampu gantung
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2a1a');
  g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // jendela: langit malam + bulan
  ctx.fillStyle = '#101736';
  ctx.fillRect(940, 110, 240, 200);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath(); ctx.arc(1100, 160, 26, 0, Math.PI * 2); ctx.fill();
  for (const s of STARS.slice(0, 30)) {
    ctx.fillStyle = 'rgba(255,244,214,0.7)';
    ctx.fillRect(950 + (s.x % 220), 120 + (s.y % 180), 2, 2);
  }
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 10;
  ctx.strokeRect(940, 110, 240, 200);
  ctx.beginPath(); ctx.moveTo(1060, 110); ctx.lineTo(1060, 310); ctx.moveTo(940, 210); ctx.lineTo(1180, 210); ctx.stroke();
  // lampu gantung berayun pelan
  const sway = Math.sin(t * 0.6) * 6;
  ctx.strokeStyle = '#2c2113'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640 + sway, 0); ctx.lineTo(640 + sway, 90); ctx.stroke();
  const lg = ctx.createRadialGradient(640 + sway, 110, 4, 640 + sway, 110, 105);
  lg.addColorStop(0, 'rgba(255,201,92,0.32)');
  lg.addColorStop(1, 'rgba(255,201,92,0)');
  ctx.fillStyle = lg;
  ctx.beginPath(); ctx.arc(640 + sway, 110, 105, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.lanternGlow;
  ctx.beginPath(); ctx.arc(640 + sway, 104, 16, 0, Math.PI * 2); ctx.fill();
  // dinding roda gigi hias
  ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3;
  for (const [gx, gy, gr] of [[180, 180, 34], [240, 240, 22], [150, 300, 18]]) {
    ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(gx + Math.cos(a) * gr, gy + Math.sin(a) * gr);
      ctx.lineTo(gx + Math.cos(a) * (gr + 8), gy + Math.sin(a) * (gr + 8));
      ctx.stroke();
    }
  }
  // Bagan Pasang (kertas di dinding)
  ctx.fillStyle = P.paper;
  ctx.fillRect(990, 250, 90, 120);
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 2; ctx.strokeRect(990, 250, 90, 120);
  ctx.fillStyle = P.ink;
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('BAGAN', 1035, 275);
  ctx.fillText('PASANG', 1035, 292);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('7 · 4 · 9', 1035, 325);
  ctx.textAlign = 'left';
  // meja kerja + perkakas
  ctx.fillStyle = P.wood;
  ctx.fillRect(560, 500, 340, 26);
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(580, 526, 16, 70); ctx.fillRect(864, 526, 16, 70);
  ctx.fillStyle = '#c8a24a';
  if (!state.inventory.includes('brassKey')) {
    ctx.beginPath(); ctx.arc(700, 470, 16, 0, Math.PI * 2); ctx.fill(); // kunci (bila belum diambil)
  }
  ctx.fillStyle = '#7a5a16';
  if (!state.inventory.includes('oilCan')) {
    ctx.fillRect(812, 462, 34, 26); // kaleng minyak
  }
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(620, 486, 40, 6); // obeng
  // laci
  ctx.fillStyle = '#54391f';
  ctx.fillRect(420, 500, 110, 80);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 2; ctx.strokeRect(428, 508, 94, 30);
  ctx.fillStyle = '#3d6ea5';
  ctx.fillRect(436, 516, 18, 12); // kain lap biru
  // lantai kayu
  ctx.fillStyle = '#1d1409';
  ctx.fillRect(0, 585, W, 135);
  ctx.strokeStyle = 'rgba(255,220,150,0.08)';
  for (let y = 610; y < H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // pintu ke dermaga
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(1140, 380, 90, 205);
  ctx.strokeStyle = P.brass; ctx.lineWidth = 3; ctx.strokeRect(1140, 380, 90, 205);
  ctx.fillStyle = P.brass;
  ctx.beginPath(); ctx.arc(1152, 490, 5, 0, Math.PI * 2); ctx.fill();
}

export function drawPier(ctx, state, t) {
  sky(ctx, t, 420);
  // deretan rumah pelabuhan di seberang
  house(ctx, 60, 330, 130, 90, true, t, 1.1);
  house(ctx, 230, 340, 110, 80, false, t, 2.3);
  house(ctx, 900, 330, 140, 90, true, t, 0.4);
  house(ctx, 1080, 340, 120, 80, true, t, 3.0);
  // mercusuar di kejauhan — menara bergaris merah-putih, galeri + lampu
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.moveTo(624, 420); ctx.lineTo(632, 150); ctx.lineTo(648, 150); ctx.lineTo(656, 420);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(627, 210, 26, 34);
  ctx.fillRect(629, 300, 22, 34);
  ctx.fillStyle = '#1c2547';
  ctx.fillRect(618, 132, 44, 20);
  ctx.fillStyle = state.clockWound ? P.lanternGlow : '#2c2113';
  ctx.beginPath(); ctx.arc(640, 112, 16, 0, Math.PI * 2); ctx.fill();
  if (state.clockWound) {
    const g = ctx.createRadialGradient(640, 112, 4, 640, 112, 130);
    g.addColorStop(0, 'rgba(255,207,110,0.55)');
    g.addColorStop(1, 'rgba(255,207,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(640, 112, 130, 0, Math.PI * 2); ctx.fill();
    // sorot lampu menyapu laut
    ctx.fillStyle = 'rgba(255,207,110,0.10)';
    ctx.beginPath();
    ctx.moveTo(640, 112); ctx.lineTo(240, 420); ctx.lineTo(240, 470); ctx.lineTo(640, 130);
    ctx.closePath(); ctx.fill();
  }
  sea(ctx, 420, 500, t);
  // dermaga kayu
  ctx.fillStyle = P.wood;
  ctx.fillRect(0, 500, W, 220);
  ctx.fillStyle = P.woodDark;
  for (let x = 0; x < W; x += 90) ctx.fillRect(x, 500, 6, 220);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 530; y < 720; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // lentera 9, 7, 4 di dermaga
  lanternPost(ctx, 420, 500, state.litLanterns.has(9), t, 1.7, 9);
  lanternPost(ctx, 560, 500, state.litLanterns.has(7), t, 0.9, 7);
  lanternPost(ctx, 800, 500, state.litLanterns.has(4), t, 2.6, 4);
  // kapal SRI WIDURI
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.moveTo(990, 470); ctx.lineTo(1200, 470); ctx.lineTo(1170, 505); ctx.lineTo(1020, 505); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(1095, 470); ctx.lineTo(1095, 380); ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.moveTo(1095, 384); ctx.lineTo(1095, 452); ctx.lineTo(1150, 452); ctx.closePath(); ctx.fill();
  ctx.fillStyle = P.brass;
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('SRI WIDURI', 1095, 492);
  ctx.textAlign = 'left';
  // peti ikan + jaring
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(120, 520, 70, 46);
  ctx.fillRect(140, 478, 60, 42);
  ctx.strokeStyle = '#c8b98a'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(210, 520 + i * 9); ctx.lineTo(280, 500 + i * 9); ctx.stroke(); }
  // papan penunjuk jalan: ke bengkel (kiri) & ke mercusuar (tengah)
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(86, 440, 8, 70);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(60, 428, 60, 22);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('← BENGKEL', 90, 443);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(716, 440, 8, 80);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(686, 428, 68, 22);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('MERCUSUAR ↑', 720, 443);
  ctx.textAlign = 'left';
  // lapak Nia: meja + kain + botol tinta
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(960, 500, 130, 18);
  ctx.fillStyle = '#7a4a9a';
  ctx.fillRect(960, 470, 130, 30);
  ctx.fillStyle = '#2b2118'; ctx.fillRect(980, 446, 10, 22);
  ctx.fillStyle = '#3a6ea5'; ctx.fillRect(1000, 446, 10, 22);
  ctx.fillStyle = '#c0392b'; ctx.fillRect(1020, 446, 10, 22);
}

export function drawLighthouse(ctx, state, t) {
  // interior menara batu: dinding melengkung, tangga spiral, lensa lampu
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#232a4a');
  g.addColorStop(1, '#12162e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // lengkung batu
  ctx.strokeStyle = 'rgba(255,220,150,0.10)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(640, 720, 260 + i * 90, Math.PI, Math.PI * 2); ctx.stroke();
  }
  // jendela bundar: langit + bintang
  ctx.fillStyle = '#0b1026';
  ctx.beginPath(); ctx.arc(220, 260, 90, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = P.brassDark; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(220, 260, 90, 0, Math.PI * 2); ctx.stroke();
  for (const s of STARS.slice(30, 60)) {
    ctx.fillStyle = 'rgba(255,244,214,0.8)';
    ctx.fillRect(150 + (s.x % 140), 190 + (s.y % 140), 2, 2);
  }
  // cahaya lensa lampu (bila jam sudah diputar, menyala)
  if (state.clockWound) {
    const lg = ctx.createRadialGradient(220, 260, 10, 220, 260, 260);
    lg.addColorStop(0, 'rgba(255,207,110,0.6)');
    lg.addColorStop(1, 'rgba(255,207,110,0)');
    ctx.fillStyle = lg;
    ctx.beginPath(); ctx.arc(220, 260, 260, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(120,140,180,0.10)';
    ctx.beginPath(); ctx.arc(220, 260, 70, 0, Math.PI * 2); ctx.fill();
  }
  // Jam Besar di tengah
  drawClock(ctx, 560, 345, t, state.clockWound);
  // tiga dial di bawah jam
  for (let i = 0; i < 3; i++) {
    const dx = 470 + i * 90;
    ctx.fillStyle = '#8a6420';
    ctx.beginPath(); ctx.arc(dx, 495, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.paper;
    ctx.beginPath(); ctx.arc(dx, 495, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.ink;
    ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(state.dials[i]), dx, 504);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = P.brass;
  ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('PASANG MENYEBUT URUTAN', 560, 545);
  ctx.textAlign = 'left';
  // roda gigi besar di kanan bawah (panel terbuka bila dial benar)
  ctx.strokeStyle = state.gearsOiled ? '#d9a441' : '#5a4a26';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(780, 555, 40, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (state.gearsOiled ? t * 0.4 : 0);
    ctx.beginPath();
    ctx.moveTo(780 + Math.cos(a) * 40, 555 + Math.sin(a) * 40);
    ctx.lineTo(780 + Math.cos(a) * 50, 555 + Math.sin(a) * 50);
    ctx.stroke();
  }
  if (state.gearsOiled) {
    ctx.fillStyle = 'rgba(255,207,110,0.25)';
    ctx.beginPath(); ctx.arc(780, 555, 46, 0, Math.PI * 2); ctx.fill();
  }
  // tangga spiral turun
  ctx.fillStyle = '#1c2547';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(1120, 380 + i * 34, 110 - i * 8, 16);
  }
  // lantai batu
  ctx.fillStyle = '#0e1226';
  ctx.fillRect(0, 600, W, 120);
  ctx.strokeStyle = 'rgba(255,220,150,0.07)';
  for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x - 40, 720); ctx.stroke(); }
}

export { drawMara, drawOlan, drawDarman, drawNia, drawGull };
