// LANTERNLIGHT — state.js
// Keadaan permainan: adegan, posisi Mara, inventaris, bendera ingatan,
// lentera yang menyala, dial jam, dan skor. Satu-satunya tempat yang
// menulis flag — supaya "The Harbour Remembers" bisa dilacak di satu file.

import { ITEM_DEFS, TIDE_ORDER, CLOCK_CODE, scoreOf } from './config.js';

export function freshState() {
  return {
    scene: 'workshop',
    x: 640, y: 585,            // posisi Mara (px, lantai adegan)
    face: 1,                   // 1 kanan, -1 kiri
    walking: false,
    target: null,              // { x, y, then } — jalan lalu lakukan
    inventory: [],             // id item
    selected: null,            // id item terpilih untuk dipakai
    flags: new Set(),          // ingatan pelabuhan
    litLanterns: new Set(),    // nomor lentera yang menyala
    nextTide: 0,               // indeks urutan pasang berikutnya
    dials: [0, 0, 0],          // tiga dial jam besar
    dialsOpen: false,          // panel jam terbuka
    gearsOiled: false,
    clockWound: false,
    won: false,
    kindness: 0,               // perbuatan baik yang diingat
    puzzlesSolved: 0,
    startedAt: Date.now(),
    playSeconds: 0,
    muted: false,
    journalOpen: false,
    toast: null,               // { text, until }
    hintCount: 0,
  };
}

export function hasFlag(s, f) { return s.flags.has(f); }
export function setFlags(s, list) {
  if (!list) return;
  for (const f of list) s.flags.add(f);
}
export function hasItem(s, id) { return s.inventory.includes(id); }
export function giveItem(s, id) {
  if (!hasItem(s, id)) s.inventory.push(id);
  return ITEM_DEFS[id].name;
}
export function removeItem(s, id) {
  s.inventory = s.inventory.filter((i) => i !== id);
  if (s.selected === id) s.selected = null;
}

export function litCount(s) { return s.litLanterns.size; }
export function nextLantern(s) { return TIDE_ORDER[s.nextTide] ?? null; }

export function lightLantern(s, n) {
  s.litLanterns.add(n);
  s.nextTide++;
  s.puzzlesSolved++;
  return litCount(s);
}

export function dialsMatch(s) {
  return s.dials[0] === CLOCK_CODE[0] && s.dials[1] === CLOCK_CODE[1] && s.dials[2] === CLOCK_CODE[2];
}

export function finalScore(s) { return scoreOf(s); }

// --- simpan / lanjutkan (localStorage, offline, tanpa network) ---
const SAVE_KEY = 'lanternlight-mara-save-v1';
export function saveGame(s) {
  try {
    const data = {
      scene: s.scene, x: s.x, inventory: s.inventory,
      flags: [...s.flags], litLanterns: [...s.litLanterns], nextTide: s.nextTide,
      dials: s.dials, dialsOpen: s.dialsOpen, gearsOiled: s.gearsOiled,
      clockWound: s.clockWound, kindness: s.kindness, puzzlesSolved: s.puzzlesSolved,
      playSeconds: s.playSeconds, startedAt: s.startedAt,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch { return false; }
}
export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    const s = freshState();
    Object.assign(s, d, { flags: new Set(d.flags || []), litLanterns: new Set(d.litLanterns || []) });
    return s;
  } catch { return null; }
}
export function hasSave() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
}
