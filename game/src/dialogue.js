// LANTERNLIGHT — dialogue.js
// Mesin dialog: antrean node, efek ketik huruf demi huruf, pilihan yang
// menulis ingatan (flag), dan pemberian item di tengah percakapan.
// Dialog adalah tempat "The Harbour Remembers" terlihat: baris yang
// muncul bergantung pada flag yang sudah ditulis pemain.

import { setFlags, hasFlag, giveItem } from './state.js';

export function makeDialogue() {
  return {
    active: null,      // { nodes, i, shown, done, choices }
    charTimer: 0,
    // Mulai pohon dialog dari story.js (array node).
    start(nodes, state, table) {
      this.active = { nodes, i: 0, shown: 0, done: false, choices: null, table: table || null };
      this.advance(state);
    },
    // Cari node berikutnya yang lolos `when` (flag).
    advance(state) {
      const d = this.active;
      if (!d) return;
      while (d.i < d.nodes.length) {
        const node = d.nodes[d.i];
        if (node.when && !node.when.every((f) => hasFlag(state, f))) { d.i++; continue; }
        if (node.set) setFlags(state, node.set);
        if (node.give) giveItem(state, node.give);
        d.shown = 0;
        d.done = false;
        d.choices = node.choices || null;
        return;
      }
      this.active = null;
    },
    // Ketik: panggil tiap frame; kembalikan true bila baris selesai.
    tick(dt) {
      const d = this.active;
      if (!d || d.done) return;
      const node = d.nodes[d.i];
      if (!node) return;
      this.charTimer += dt;
      const speed = 55; // huruf/detik
      const target = Math.floor(this.charTimer * speed);
      const next = Math.min(node.text.length, target);
      if (next > d.shown) {
        d.shown = next;
        if (next % 3 === 0 && this.onChar) this.onChar();
      }
      if (d.shown >= node.text.length) d.done = true;
    },
    current() {
      const d = this.active;
      if (!d) return null;
      return d.nodes[d.i] || null;
    },
    shownText() {
      const node = this.current();
      if (!node) return '';
      return node.text.slice(0, this.active.shown);
    },
    // Klik / spasi: selesaikan baris, atau lanjut ke node berikut.
    press(state) {
      const d = this.active;
      if (!d) return false;
      const node = this.current();
      if (!node) { this.active = null; return true; }
      if (!d.done) { d.shown = node.text.length; d.done = true; return true; }
      if (d.choices) return true; // tunggu pilihan diklik
      this.charTimer = 0;
      d.i++;
      this.advance(state);
      return true;
    },
    // Pilih jawaban: tulis flag pilihan, lompat ke pohon `goto`
    // (kunci lain di tabel DIALOGUE) atau ke node ber-id di pohon ini.
    choose(state, index) {
      const d = this.active;
      if (!d || !d.choices) return false;
      const c = d.choices[index];
      if (!c) return false;
      if (c.when && !c.when.every((f) => hasFlag(state, f))) return false;
      if (c.set) setFlags(state, c.set);
      this.charTimer = 0;
      if (d.table && d.table[c.goto]) {
        d.nodes = d.table[c.goto];
        d.i = 0; d.shown = 0; d.done = false; d.choices = null;
        this.advance(state);
        return true;
      }
      const gi = d.nodes.findIndex((n) => n.id === c.goto);
      d.i = gi >= 0 ? gi : d.i + 1;
      this.advance(state);
      return true;
    },
    close() { this.active = null; },
  };
}
