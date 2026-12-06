// LANTERNLIGHT — main.js
// Bootstrap + game loop + penanganan klik. Alur klik:
//   dialog aktif      → lanjutkan dialog / pilih jawaban
//   klik slot tas     → pilih / lepas item
//   klik hotspot      → Mara berjalan ke sana, lalu memakai (walk + use)
//   klik lantai       → berjalan ke titik itu
//   intro terbuka     → tutup intro, mulai permainan
// Tanpa network, tanpa library: canvas 2D + WebAudio saja.

import { W, H, SCENES } from './config.js';
import { freshState, saveGame, loadGame, hasSave } from './state.js';
import { makeDialogue } from './dialogue.js';
import { makeParticles } from './particles.js';
import { makeInput } from './input.js';
import { render } from './render.js';
import { activateHotspot } from './scenes.js';
import { HOTSPOTS, DIALOGUE } from './story.js';
import { ensureAudio, sfx } from './audio.js';
import { applyShot } from './shots.js';
import { slotAt } from './inventory.js';
import { INTERACT_DIST, WALK_SPEED } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  state: freshState(),
  dialogue: makeDialogue(),
  particles: makeParticles(20261206),
  input: null,
  showIntro: true,
  winAt: 0,
  pendingHotspot: null,
  toast(text, secs) {
    this.state.toast = { text, until: this.time + secs };
  },
  time: 0,
};
game.toast = game.toast.bind(game);

game.dialogue.onChar = () => sfx.talk();

// --- muat simpanan bila ada (lanjutkan permainan) ---
if (hasSave()) {
  const loaded = loadGame();
  if (loaded && !loaded.won) {
    game.state = loaded;
    game.showIntro = false;
  }
}

game.particles.ambient(20, { x: 60, y: 80, w: 1160, h: 420 });

// --- input ---
function walkTo(x, y, then) {
  const s = game.state;
  const floorY = SCENES[s.scene].floorY;
  s.target = { x: Math.max(40, Math.min(W - 40, x)), y: floorY, then: then || null };
  s.walking = true;
}

function arriveAtHotspot(h, px, py) {
  const s = game.state;
  // Klik berulang ke hotspot yang sama saat sedang berjalan: abaikan
  // (jangan me-reset jalan dan janji aktivasinya).
  if (s.walking && game.pendingHotspot === h.id) return;
  game.pendingHotspot = h.id;
  // berdiri di dekat hotspot, menghadap ke arahnya
  const standX = Math.max(50, Math.min(W - 50, h.x + (s.x < h.x ? -70 : 70)));
  walkTo(standX, SCENES[s.scene].floorY, () => { game.pendingHotspot = null; activateHotspot(game, h, px, py); });
}

game.input = makeInput(canvas, {
  onMove(x, y) {
    const s = game.state;
    if (game.dialogue.active || s.journalOpen) { game.input.hover = null; return; }
    game.input.hover = game.input.hotspotAt(s, x, y);
  },
  onClick(x, y) {
    ensureAudio(game.state.muted);
    const s = game.state;
    if (game.showIntro) {
      game.showIntro = false;
      sfx.lantern();
      // dialog pembuka Olan langsung dimulai (pohon lengkap, menulis flag)
      game.dialogue.start(DIALOGUE.olan_first, s, DIALOGUE);
      return;
    }
    if (s.journalOpen) { s.journalOpen = false; return; }
    // dialog aktif: klik lanjut / pilih jawaban
    if (game.dialogue.active) {
      const d = game.dialogue.active;
      if (d.done && d.choices) {
        const boxX = 90, boxY = 54;
        d.choices.forEach((c, i) => {
          const cy = boxY + 118 + i * 32;
          if (x >= boxX && x <= boxX + 1100 && y >= cy && y <= cy + 28) {
            sfx.click();
            game.dialogue.choose(s, i);
          }
        });
        return;
      }
      game.dialogue.press(s);
      return;
    }
    // klik slot tas
    const slot = slotAt(s, x, y);
    if (slot) {
      s.selected = s.selected === slot ? null : slot;
      sfx.click();
      return;
    }
    // klik hotspot: jalan lalu pakai
    const h = game.input.hotspotAt(s, x, y);
    if (h) {
      sfx.click();
      if (Math.abs(s.x - h.x) < INTERACT_DIST * 2.4 && Math.abs(s.y - h.y) < 220) {
        activateHotspot(game, h, x, y);
      } else {
        arriveAtHotspot(h, x, y);
      }
      return;
    }
    // klik lantai kosong: berjalan
    if (y > SCENES[s.scene].floorY - 140) {
      walkTo(x, y, null);
      sfx.step();
    }
  },
  onJournal() {
    const s = game.state;
    if (game.showIntro) return;
    s.journalOpen = !s.journalOpen;
    sfx.click();
  },
  onMute() {
    const s = game.state;
    s.muted = !s.muted;
    ensureAudio(s.muted);
    game.toast(s.muted ? 'Suara dimatikan (M untuk menyalakan).' : 'Suara dinyalakan.', 2);
  },
  onAdvance() {
    const s = game.state;
    if (game.showIntro) { game.showIntro = false; return; }
    if (s.journalOpen) { s.journalOpen = false; return; }
    if (game.dialogue.active) game.dialogue.press(s);
  },
  onEscape() {
    const s = game.state;
    if (s.journalOpen) s.journalOpen = false;
    else if (game.dialogue.active) game.dialogue.close();
    else s.selected = null;
  },
});

// --- panggung screenshot (?shot=...) ---
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(game, shot);
  // bekukan waktu animasi sedikit supaya gambar stabil
  game.time = 4.2;
}

// --- loop ---
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;
  const s = game.state;
  s.playSeconds += dt;

  // jalan
  if (s.walking && s.target) {
    const dx = s.target.x - s.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      s.x = s.target.x;
      s.walking = false;
      const then = s.target.then;
      s.target = null;
      if (then) then();
    } else {
      s.x += Math.sign(dx) * step;
      s.face = Math.sign(dx);
    }
  }

  // dialog mengetik
  game.dialogue.tick(dt);
  // partikel
  game.particles.update(dt, game.time);
  // simpan otomatis tiap 10 detik
  if (!s.won && Math.floor(s.playSeconds) % 10 === 0 && Math.floor((s.playSeconds - dt)) % 10 !== 0) {
    saveGame(s);
  }
  render(ctx, game, game.time, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Tanda untuk alat screenshot: game siap & frame pertama tergambar.
window.__lanternlightReady = true;
// Akses keadaan untuk playtest otomatis (dan debugging di konsol).
window.__game = game;
