// LANTERNLIGHT — scenes.js
// Logika tiap hotspot: apa yang terjadi saat Mara sampai di sana.
// Satu fungsi per jenis aksi — bicara, ambil, baca, nyalakan, putar,
// minyaki, pergi — supaya alur puzzle terbaca dari nama fungsinya.
//
// Rantai puzzle (ringkas):
//  bengkel: pamit ke Olan → ambil Kunci + Minyak → baca Bagan Pasang (7·4·9)
//           → laci: Kait Darman (setelah Darman memintanya)
//  dermaga: kembalikan Kait → Stoples Kunang-Kunang → nyalakan lentera 7·4·9
//           → Nia memberi Bagan Bintang setelah lentera 7 menyala
//  mercusuar: buka pintu dengan Kunci → dial 7·4·9 → minyak → kunci → MENANG

import {
  DIALOGUE, HOTSPOTS, LANTERN_LINES, DIAL_LINES, WIN_TEXT,
} from './story.js';
import {
  hasFlag, setFlags, hasItem, giveItem, removeItem, lightLantern, nextLantern,
  dialsMatch, finalScore,
} from './state.js';
import { TIDE_ORDER, CLOCK_CODE } from './config.js';
import { sfx } from './audio.js';

export function hotspotById(id) { return HOTSPOTS.find((h) => h.id === id); }

// Hotspot yang sudah "habis" (item diambil) tidak lagi merespons.
export function isTaken(state, h) {
  if (!h.take) return false;
  return hasItem(state, h.take.item) || (h.take.item === 'fishHook' && hasFlag(state, 'hookReturned'));
}

function say(game, text, speaker = 'Mara') {
  game.dialogue.start([{ speaker, text }], game.state, DIALOGUE);
}

function narrate(game, text) {
  say(game, text, '—');
}

// ---------- BICARA: pilih pohon dialog sesuai ingatan ----------

function talkTo(game, h) {
  const s = game.state;
  if (h.id === 'olan') {
    if (hasFlag(s, 'clockWound')) return game.dialogue.start(DIALOGUE.olan_done, s, DIALOGUE);
    if (hasFlag(s, 'tookKeyRude') && !hasFlag(s, 'olanNoted')) {
      return game.dialogue.start(DIALOGUE.olan_after_key_rude, s, DIALOGUE);
    }
    if (hasItem(s, 'brassKey') && !hasFlag(s, 'olanBriefed') && !hasFlag(s, 'tookKeyRude')) {
      return game.dialogue.start(DIALOGUE.olan_after_key_kind, s, DIALOGUE);
    }
    if (!hasFlag(s, 'olanBriefed')) return game.dialogue.start(DIALOGUE.olan_first, s, DIALOGUE);
    return game.dialogue.start(DIALOGUE.olan_idle, s, DIALOGUE);
  }
  if (h.id === 'darman') {
    if (hasItem(s, 'fishHook')) {
      removeItem(s, 'fishHook');
      if (hasFlag(s, 'darmanPromised')) {
        setFlags(s, ['hookReturned']);
        s.kindness += 1;
        sfx.pickup();
        return game.dialogue.start(DIALOGUE.darman_hook_returned, s, DIALOGUE);
      }
      // berjanji lalu datang tanpa kait? tidak — kait ada di tangan:
      // ini jalur "janji ditepati walau tanpa kata"
      setFlags(s, ['hookReturned']);
      s.kindness += 1;
      return game.dialogue.start(DIALOGUE.darman_hook_returned, s, DIALOGUE);
    }
    if (hasFlag(s, 'darmanWantsHook')) return game.dialogue.start(DIALOGUE.darman_no_hook_yet, s, DIALOGUE);
    if (hasFlag(s, 'hasJar')) return game.dialogue.start(DIALOGUE.darman_after, s, DIALOGUE);
    return game.dialogue.start(DIALOGUE.darman_first, s, DIALOGUE);
  }
  if (h.id === 'nia') {
    if (hasFlag(s, 'clockWound')) return game.dialogue.start(DIALOGUE.nia_done, s, DIALOGUE);
    if (hasFlag(s, 'niaPaid')) return game.dialogue.start(DIALOGUE.nia_done, s, DIALOGUE);
    if (s.litLanterns.has(7)) {
      // Nia melihat lapaknya terang — tak peduli apakah kau sempat
      // berjanji dulu atau tidak. Lentera yang menyala adalah buktinya.
      setFlags(s, ['niaPaid', 'knowsCode', 'niaWantsSeven']);
      s.kindness += 1;
      s.puzzlesSolved += 1;
      sfx.lantern();
      return game.dialogue.start(DIALOGUE.nia_after_seven, s, DIALOGUE);
    }
    if (hasFlag(s, 'niaWantsSeven')) return game.dialogue.start(DIALOGUE.nia_waiting, s, DIALOGUE);
    return game.dialogue.start(DIALOGUE.nia_first, s, DIALOGUE);
  }
  if (h.id === 'gull') {
    if (hasFlag(s, 'clockWound')) return game.dialogue.start(DIALOGUE.gull_done, s, DIALOGUE);
    if (hasFlag(s, 'gullMet')) return game.dialogue.start(DIALOGUE.gull_after, s, DIALOGUE);
    return game.dialogue.start(DIALOGUE.gull_first, s, DIALOGUE);
  }
  return narrate(game, h.look);
}

// ---------- AMBIL / BACA ----------

function takeItem(game, h) {
  const s = game.state;
  const t = h.take;
  if (t.needFlag && !hasFlag(s, t.needFlag)) {
    sfx.denied();
    return narrate(game, t.denyLine);
  }
  giveItem(s, t.item);
  sfx.pickup();
  game.particles.burst(h.x, h.y - 20, 18);
  if (t.item === 'brassKey') {
    if (hasFlag(s, 'olanBriefed')) {
      s.kindness += 1;
      return narrate(game, t.politeLine);
    }
    setFlags(s, ['tookKeyRude']);
    return narrate(game, t.rudeLine);
  }
  return narrate(game, t.line);
}

// ---------- LENTERA ----------

function useLantern(game, h) {
  const s = game.state;
  const n = h.lantern;
  if (s.litLanterns.has(n)) return narrate(game, LANTERN_LINES.already(n));
  if (!hasItem(s, 'fireflyJar')) {
    sfx.denied();
    return narrate(game, LANTERN_LINES.noJar);
  }
  if (!hasFlag(s, 'knowsTide')) {
    sfx.denied();
    return narrate(game, LANTERN_LINES.noTide);
  }
  if (nextLantern(s) !== n) {
    sfx.denied();
    return narrate(game, LANTERN_LINES.wrongOrder);
  }
  lightLantern(s, n);
  sfx.lantern();
  game.particles.burst(h.x, h.y - 60, 36, 'rgba(255,207,110,0.95)');
  game.toast(`Lentera ${n} menyala — ${s.litLanterns.size} dari 3 lentera dermaga`, 3);
  if (s.litLanterns.size === TIDE_ORDER.length) {
    s.puzzlesSolved += 1;
    game.toast('Ketiga lentera dermaga menyala! Jalan ke mercusuar terbuka.', 4);
  }
  return narrate(game, LANTERN_LINES.lit(n));
}

// ---------- JAM BESAR ----------

function useDials(game, h, px) {
  const s = game.state;
  if (s.dialsOpen) return narrate(game, 'Panel jam sudah terbuka. Roda gigi di dalamnya menunggu minyak — lalu kunci.');
  if (!hasFlag(s, 'knowsCode') && !hasFlag(s, 'knowsTide')) {
    sfx.denied();
    return narrate(game, DIAL_LINES.needCode);
  }
  // Dial yang diklik yang berputar: tiga dial di x 470 / 560 / 650.
  // Pemain memutar tiap dial sendiri sampai angkanya benar.
  // Putaran biasa hanya menampilkan toast (tanpa dialog) supaya pemain
  // bisa memutar cepat; dialog hanya saat panel terbuka.
  const idx = Math.max(0, Math.min(2, Math.round(((px ?? 560) - 470) / 90)));
  s.dials[idx] = (s.dials[idx] + 1) % 10;
  sfx.dial();
  if (dialsMatch(s)) {
    s.dialsOpen = true;
    s.puzzlesSolved += 1;
    sfx.lantern();
    game.particles.burst(560, 345, 30);
    return narrate(game, DIAL_LINES.open);
  }
  game.toast(`Dial: ${s.dials[0]} — ${s.dials[1]} — ${s.dials[2]}`, 1.2);
  return true;
}

function useGears(game, h) {
  const s = game.state;
  if (!s.dialsOpen) {
    sfx.denied();
    return narrate(game, 'Roda gigi itu di balik panel jam. Buka dulu panelnya — putar tiga dial ke angka pasang.');
  }
  if (s.gearsOiled) return narrate(game, 'Roda gigi sudah berkilau oleh minyak. Sekarang: kunci. Putar Kunci Kuningan di lubang jam.');
  if (!hasItem(s, 'oilCan')) {
    sfx.denied();
    return narrate(game, 'Roda gigi kering dan berdebu. Kau butuh minyak — Kaleng Minyak Paus di bengkel Olan.');
  }
  s.gearsOiled = true;
  s.puzzlesSolved += 1;
  sfx.oil();
  game.particles.burst(780, 555, 24);
  return narrate(game, 'Kau menuangkan minyak paus ke roda gigi. Mereka berkilau — dan untuk pertama kalinya malam ini, jam itu berdesah pelan, seperti bernapas.');
}

function useClock(game, h) {
  const s = game.state;
  if (s.clockWound) return narrate(game, 'Jam Besar berdenyut tenang. DONG — setiap dentingnya menyalakan satu lentera lagi di kejauhan.');
  if (!s.dialsOpen) return narrate(game, h.look);
  if (!s.gearsOiled) {
    sfx.denied();
    return narrate(game, 'Kunci takkan berputar di roda gigi yang kering. Minyak dulu — baru kunci. Begitu kata Camar Kuningan.');
  }
  if (!hasItem(s, 'brassKey')) {
    sfx.denied();
    return narrate(game, 'Lubang kunci Jam Besar menunggu Kunci Kuningan. Ia masih di bengkel Olan — atau di tanganmu?');
  }
  // MENANG
  s.clockWound = true;
  s.won = true;
  for (let n = 1; n <= 12; n++) s.litLanterns.add(n);
  s.puzzlesSolved += 1;
  sfx.win();
  game.particles.burst(560, 345, 60);
  game.winAt = performance.now();
  game.dialogue.start(
    [{ speaker: '—', text: WIN_TEXT.lines[0] }],
    s, DIALOGUE,
  );
  return true;
}

// ---------- PERGI ----------

function goTo(game, h) {
  const s = game.state;
  if (h.id === 'doorToPier') { changeScene(game, 'pier', 120, 560); return true; }
  if (h.id === 'doorToWorkshop') { changeScene(game, 'workshop', 1150, 585); return true; }
  if (h.id === 'doorToLighthouse') {
    if (!hasItem(s, 'brassKey') && s.litLanterns.size < 3) {
      sfx.denied();
      return narrate(game, 'Jalan ke mercusuar menanjak dalam gelap. Sebaiknya nyalakan lentera dermaga dulu — dan bawa Kunci Kuningan.');
    }
    changeScene(game, 'lighthouse', 1120, 600);
    return true;
  }
  if (h.id === 'stairsDown') { changeScene(game, 'pier', 640, 560); return true; }
  return false;
}

export function changeScene(game, scene, x, y) {
  const s = game.state;
  s.scene = scene;
  s.x = x; s.y = y;
  s.target = null;
  s.walking = false;
  s.selected = null;
  game.particles.list.length = 0;
  game.particles.ambient(scene === 'pier' ? 26 : 14, { x: 60, y: 80, w: 1160, h: 420 });
  sfx.click();
  game.toast(scene === 'pier' ? 'Dermaga Teluk Senja — angin laut, lentera padam.' : scene === 'lighthouse' ? 'Ruang Lampu Mercusuar — Jam Besar berhenti di 23:58.' : 'Bengkel Jam Master Olan — bau minyak paus dan kayu.', 3);
}

// ---------- TITIK MASUK UTAMA: klik hotspot ----------

export function activateHotspot(game, h, px, py) {
  const s = game.state;
  // Item terpilih dipakai pada hotspot (walk + use sekaligus).
  if (s.selected) {
    const item = s.selected;
    s.selected = null;
    if (item === 'fireflyJar' && h.lantern) return useLantern(game, h);
    if (item === 'oilCan' && h.id === 'clockGears') return useGears(game, h);
    if (item === 'brassKey' && h.id === 'grandClock') return useClock(game, h);
    if (item === 'fishHook' && h.id === 'darman') return talkTo(game, h);
    if (item === 'starChart' && h.id === 'clockDials') return useDials(game, h, px);
    if (item === 'tideChart' && (h.id === 'clockDials' || h.lantern)) {
      setFlags(s, ['knowsTide']);
      return narrate(game, 'Kau membuka Bagan Pasang: TUJUH, EMPAT, SEMBILAN. Angka itu juga yang diinginkan dial ini.');
    }
    sfx.denied();
    return narrate(game, `Itu tidak berhasil. ${h.label} tidak membutuhkan itu — coba periksa, atau bicara dulu.`);
  }

  if (h.icon === 'npc') return talkTo(game, h);
  if (h.take) return takeItem(game, h);
  if (h.read) {
    setFlags(s, h.read.set);
    sfx.pickup();
    return narrate(game, h.read.line);
  }
  if (h.lantern) return useLantern(game, h);
  if (h.id === 'clockDials') return useDials(game, h, px);
  if (h.id === 'clockGears') return useGears(game, h);
  if (h.id === 'grandClock') return useClock(game, h);
  if (h.icon === 'door') return goTo(game, h);
  return narrate(game, h.look);
}

export function objectiveLine(s) {
  if (s.won || s.clockWound) return 'Semua lentera menyala — Teluk Senja pulang.';
  if (!hasFlag(s, 'olanBriefed')) return 'Bicara dengan Master Olan di bengkel.';
  if (!hasItem(s, 'brassKey') || !hasItem(s, 'oilCan')) return 'Ambil Kunci Kuningan & Kaleng Minyak di bengkel.';
  if (!hasFlag(s, 'knowsTide')) return 'Baca Bagan Pasang di dinding bengkel.';
  if (!hasFlag(s, 'darmanWantsHook')) return 'Ke dermaga — Pak Darman menunggumu.';
  if (!hasItem(s, 'fireflyJar')) return 'Kembalikan Kait Pancing Darman untuk Stoples Kunang-Kunang.';
  if (s.litLanterns.size < 3) {
    const n = nextLantern(s);
    return `Nyalakan lentera ${n} — urutan pasang: 7, 4, 9. (${s.litLanterns.size}/3)`;
  }
  if (!hasFlag(s, 'knowsCode')) return 'Nia menunggu di lapak — lentera 7 sudah menyala untuknya.';
  if (!s.dialsOpen) return 'Ke mercusuar — putar tiga dial: 7, 4, 9.';
  if (!s.gearsOiled) return 'Minyaki roda gigi Jam Besar.';
  return 'Putar Kunci Kuningan — bangunkan Jam Besar.';
}

export { WIN_TEXT, finalScore, CLOCK_CODE };
