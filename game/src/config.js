// LANTERNLIGHT — config.js
// Satu sumber kebenaran untuk ukuran, palet, dan aturan main.
// Arah seni bernama: "Senja Indigo" — malam pelabuhan biru-tinta, jendela
// kuning hangat, syal merah Mara satu-satunya merah dingin di layar.

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 560;          // garis lantai tempat Mara berjalan (adegan luar)
export const WALK_SPEED = 230;       // px/detik
export const INTERACT_DIST = 46;     // seberapa dekat Mara harus berdiri

export const PALETTE = {
  nightTop: '#0b1026',
  nightMid: '#16224d',
  nightLow: '#27396b',
  horizon: '#e8a34c',
  sea: '#12233f',
  seaLine: '#3d5a8a',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  brass: '#d9a441',
  brassDark: '#8a6420',
  lanternGlow: '#ffcf6e',
  flame: '#ffb347',
  maraCoat: '#2e6f6a',
  maraScarf: '#c0392b',
  maraSkin: '#e8b98a',
  maraHair: '#241a12',
  paper: '#f3e6c8',
  ink: '#2b2118',
  dialogBg: 'rgba(16, 20, 44, 0.94)',
  dialogEdge: '#d9a441',
  hudBg: 'rgba(10, 14, 34, 0.82)',
  hotspotRing: '#ffd97a',
  good: '#8fe388',
  warn: '#ff9d5c',
};

// Urutan lentera menurut "pasang" — petunjuk dari Bagan Pasang di bengkel.
export const TIDE_ORDER = [7, 4, 9];
export const TOTAL_LANTERNS = 12;
export const CLOCK_CODE = [7, 4, 9]; // dial jam besar: angka pasang yang sama

// Nama-nama yang dipakai di seluruh game (G-BG12: semua bernama spesifik).
export const NAMES = {
  town: 'Teluk Senja',
  hero: 'Mara',
  heroFull: 'Mara si Magang Jam',
  master: 'Master Olan',
  fisher: 'Pak Darman',
  seller: 'Nia si Penjual Tinta',
  gull: 'Si Camar Kuningan',
  boat: 'SRI WIDURI',
  festival: 'Festival Lentera',
  clock: 'Jam Besar Mercusuar',
  guild: 'Perkumpulan Jam Teluk Senja',
};

export const SCENES = {
  workshop: { id: 'workshop', name: 'Bengkel Jam Master Olan', floorY: 585, indoor: true },
  pier: { id: 'pier', name: 'Dermaga Teluk Senja', floorY: 560, indoor: false },
  lighthouse: { id: 'lighthouse', name: 'Ruang Lampu Mercusuar', floorY: 600, indoor: true },
};

export const ITEM_DEFS = {
  brassKey: { id: 'brassKey', name: 'Kunci Kuningan', blurb: 'Kunci jam besar — berat, dingin, berukir camar.' },
  oilCan: { id: 'oilCan', name: 'Kaleng Minyak Paus', blurb: 'Minyak paus murni. Roda gigi yang kering bernyanyi bila diberi ini.' },
  fishHook: { id: 'fishHook', name: 'Kait Pancing Darman', blurb: 'Kait perak kecil, terukir "D." — milik Pak Darman yang hilang.' },
  fireflyJar: { id: 'fireflyJar', name: 'Stoples Kunang-Kunang', blurb: 'Tiga kunang-kunang berdenyut pelan. Cahaya hidup untuk lentera mati.' },
  starChart: { id: 'starChart', name: 'Bagan Bintang Nia', blurb: 'Tinta Nia: tiga bintang di atas menara menunjuk angka jam.' },
  tideChart: { id: 'tideChart', name: 'Bagan Pasang', blurb: 'Catatan pasang Olan: "Tujuh, empat, sembilan — pasang menyebut urutan."' },
};

// Skor akhir: lentera + kebaikan + kecepatan (tanpa menunggu — pacing tanpa timer menghukum).
export function scoreOf(state) {
  const lanterns = state.litLanterns.size * 100;
  const kindness = state.kindness * 150;
  const puzzles = state.puzzlesSolved * 200;
  return lanterns + kindness + puzzles;
}
