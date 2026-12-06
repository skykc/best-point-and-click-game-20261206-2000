// LANTERNLIGHT — shots.js
// Panggung screenshot: ?shot=<nama> menata keadaan game secara
// deterministik (seed tetap) supaya 4 gambar yang dinilai juri adalah
// render asli dari kode game — bukan gambar tempel.
//   cover      dermaga tengah aksi: Mara berjalan ke Lentera 7, dialog
//              Darman terbuka, 3 hotspot + tas (Kunci + Stoples) terlihat
//   workshop   bengkel: dialog Olan, meja kerja, Bagan Pasang
//   lighthouse ruang lampu: dial 7-4-9, Camar Kuningan, roda gigi
//   win        layar menang: 12 lentera menyala + skor
// Tanpa ?shot, game mulai normal dari intro.

import { DIALOGUE } from './story.js';
import { setFlags, giveItem, lightLantern } from './state.js';

export function applyShot(game, name) {
  const s = game.state;
  const d = game.dialogue;
  game.showIntro = false;
  if (name === 'cover') {
    s.scene = 'pier';
    s.x = 480; s.y = 560; s.face = 1; s.walking = true;
    setFlags(s, ['olanBriefed', 'knowsTide', 'darmanWantsHook', 'darmanPromised', 'hookReturned', 'hasJar', 'niaWantsSeven']);
    giveItem(s, 'brassKey');
    giveItem(s, 'oilCan');
    giveItem(s, 'fireflyJar');
    s.selected = 'fireflyJar';
    s.kindness = 2;
    lightLantern(s, 7);
    s.puzzlesSolved = 2;
    d.start(DIALOGUE.darman_after, s, DIALOGUE);
    d.active.shown = d.active.nodes[0].text.length;
    d.active.done = true;
  } else if (name === 'workshop') {
    s.scene = 'workshop';
    s.x = 560; s.y = 585; s.face = 1;
    setFlags(s, ['olanBriefed']);
    giveItem(s, 'brassKey');
    d.start(DIALOGUE.olan_go, s, DIALOGUE);
    d.active.shown = d.active.nodes[0].text.length;
    d.active.done = true;
  } else if (name === 'lighthouse') {
    s.scene = 'lighthouse';
    s.x = 700; s.y = 600; s.face = -1;
    setFlags(s, ['olanBriefed', 'knowsTide', 'knowsCode', 'gullMet', 'gullHint', 'darmanWantsHook', 'hookReturned', 'hasJar', 'niaWantsSeven', 'niaPaid']);
    giveItem(s, 'brassKey');
    giveItem(s, 'oilCan');
    giveItem(s, 'fireflyJar');
    giveItem(s, 'starChart');
    lightLantern(s, 7); lightLantern(s, 4); lightLantern(s, 9);
    s.dials = [7, 4, 9];
    s.dialsOpen = true;
    s.selected = 'oilCan';
    s.kindness = 3;
    s.puzzlesSolved = 5;
    d.start(DIALOGUE.gull_after, s, DIALOGUE);
    d.active.shown = d.active.nodes[0].text.length;
    d.active.done = true;
  } else if (name === 'win') {
    s.scene = 'pier';
    setFlags(s, ['olanBriefed', 'knowsTide', 'knowsCode', 'gullMet', 'hookReturned', 'niaPaid', 'clockWound']);
    for (let n = 1; n <= 12; n++) s.litLanterns.add(n);
    s.clockWound = true;
    s.won = true;
    s.kindness = 3;
    s.puzzlesSolved = 7;
  }
  // kunang-kunang ambient supaya adegan hidup di gambar diam
  game.particles.list.length = 0;
  game.particles.ambient(s.scene === 'pier' ? 26 : 14, { x: 60, y: 80, w: 1160, h: 420 });
}

export const SHOT_NAMES = ['cover', 'workshop', 'lighthouse', 'win'];
