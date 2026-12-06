# LANTERNLIGHT — Mara of Teluk Senja

A point-and-click adventure for make.fun `best-point-and-click-game-20261206-2000`.

**Malam Festival Lentera. Jam Besar Mercusuar berhenti pukul 23:58, dan dua
belas lentera kuningan Teluk Senja padam.** Mara, magang jam berumur 19 tahun,
harus menyalakan lentera-lentera itu sebelum tengah malam — atau kapal-kapal
tak bisa pulang.

## Cara bermain

- **Klik untuk berjalan & memakai** — satu klik: Mara berjalan ke hotspot,
  lalu memakainya. Pilih item di tas dulu, lalu klik hotspot untuk
  menggunakannya di sana.
- **J** membuka Jurnal (petunjuk + Catatan Pelabuhan), **M** mematikan suara,
  **Spasi** melanjutkan dialog, **Esc** menutup.
- NPC **mengingat** perbuatanmu — *The Harbour Remembers*: ambil kunci tanpa
  pamit, ingkari janji di depan laut, atau tepati kata-katamu, dan dialog
  mereka berubah.

## Rantai puzzle

Bengkel Olan (Kunci Kuningan + Minyak Paus + Bagan Pasang 7·4·9) →
Dermaga (kembalikan Kait Darman → Stoples Kunang-Kunang → nyalakan lentera
7, 4, 9 → Bagan Bintang Nia) → Mercusuar (dial 7·4·9 → minyak → kunci →
Jam Besar berdenyut lagi).

## Isi

- 3 adegan lukis-kode (Bengkel Olan, Dermaga Teluk Senja, Ruang Lampu
  Mercusuar), 4 tokoh bernama (Master Olan, Pak Darman, Nia, Si Camar
  Kuningan), 12 lentera bernama dengan kisahnya masing-masing di
  `game/src/codex.js`.
- Suara disintesis WebAudio (ombak, lonceng lentera, detak jam) — tanpa file
  luar, tanpa network. Semua seni dilukis dengan canvas 2D.
- Skor akhir: lentera + kebaikan + teka-teki.

## Menjalankan

```sh
node serve.ts            # lalu buka http://localhost:8080
```

Screenshot panggung: `?shot=cover|workshop|lighthouse|win`.

## Struktur source

- `game/src/main.js` — bootstrap + loop + klik
- `game/src/scenes.js` — logika hotspot & rantai puzzle
- `game/src/story.js` — naskah & dialog (NPC mengingat via flag)
- `game/src/codex.js` — lore 12 lentera + biografi tokoh
- `game/src/art.js` — adegan lukis & sprite (canvas)
- `game/src/render.js` — HUD, dialog, jurnal, layar menang
- `game/src/dialogue.js` — mesin dialog + pilihan
- `game/src/inventory.js` — strip tas
- `game/src/input.js` — pointer + kursor yang menjawab
- `game/src/audio.js` — synth WebAudio
- `game/src/particles.js` — kunang-kunang & percik cahaya
- `game/src/state.js` — keadaan, flag ingatan, simpan/lanjut
- `game/src/shots.js` — panggung screenshot deterministik
- `game/src/config.js` — konstanta, palet "Senja Indigo"
- `main.ts` — menyerahkan game + dossier (kit make.fun)
