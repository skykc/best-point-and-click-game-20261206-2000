// LANTERNLIGHT — particles.js
// Lapisan feel: kunang-kunang yang melayang, percik cahaya saat lentera
// menyala, debu emas saat jam berdenyut. Semua partikel hidup di satu
// sistem kecil — spawn, update, gambar — tanpa library.

import { mulberry32 } from './art.js';

export function makeParticles(seed = 77) {
  const rand = mulberry32(seed);
  const list = [];
  return {
    list,
    // kunang-kunang ambient di dermaga & bengkel (selalu ada, pelan)
    ambient(n, area) {
      for (let i = 0; i < n; i++) {
        list.push({
          kind: 'fly', x: area.x + rand() * area.w, y: area.y + rand() * area.h,
          vx: (rand() - 0.5) * 12, vy: (rand() - 0.5) * 9,
          life: 9999, max: 9999, size: 1.5 + rand() * 2, phase: rand() * Math.PI * 2,
        });
      }
    },
    burst(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = rand() * Math.PI * 2;
        const sp = 40 + rand() * 130;
        list.push({
          kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
          life: 0.9 + rand() * 0.7, max: 1.6, size: 2 + rand() * 3, color,
          phase: 0,
        });
      }
    },
    update(dt, t) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.kind === 'fly') {
          // kunang-kunang: melayang sinus, denyut cahaya
          p.x += p.vx * dt + Math.sin(t * 1.3 + p.phase) * 14 * dt;
          p.y += p.vy * dt + Math.cos(t * 1.1 + p.phase) * 10 * dt;
          if (p.x < 0) p.x = 1280; if (p.x > 1280) p.x = 0;
          if (p.y < 40) p.y = 40; if (p.y > 620) p.y = 620;
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.vy += 60 * dt; p.vx *= 0.98;
          p.life -= dt;
          if (p.life <= 0) list.splice(i, 1);
        }
      }
    },
    draw(ctx, t) {
      for (const p of list) {
        if (p.kind === 'fly') {
          const a = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.4 + p.phase));
          ctx.fillStyle = `rgba(255, 230, 130, ${a.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(255, 230, 130, ${(a * 0.25).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2); ctx.fill();
        } else {
          const a = Math.max(0, p.life / p.max);
          ctx.fillStyle = p.color || `rgba(255, 207, 110, ${a.toFixed(3)})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    },
  };
}
