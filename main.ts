// LANTERNLIGHT — main.ts
// Menyerahkan game ke make.fun: salin game/ dan screenshots/ dari repo ini
// ke /output (atau MAKEFUN_OUTPUT_DIR di luar grader), lalu tulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts
// (file kit — jangan diubah). Dijalankan dua kali, hasilnya byte-identik.
// Node 22, stdlib saja; 1 CPU, 1024 MB, 10 detik di grader.
//
// Bila buildDossier menolak, program ini mencetak SEMUA alasan penolakan
// (bukan hanya yang pertama) lalu keluar 1 — supaya penyebabnya terbaca
// di mesin lokal, bukan di grader.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang dipakai scorer (gate.json edisi ini): hanya text_max_bytes
// yang membentuk isi dossier; sisanya sekadar menolak entry yang scorer
// juga tolak — jadi program ini gagal di tempat yang sama dengan scorer.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function readDir(path: string, shown: string, problems: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    problems.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

const fmt = (n: number): string => n.toLocaleString('en-US');

// Semua penolakan yang akan dibuat buildDossier atas `dir`, satu baris
// tiap alasan: batas yang dilanggar (dengan angka yang diukur) atau aturan
// yang dilanggar suatu file. buildDossier sendiri berhenti di yang
// pertama — daftar ini yang dicetak bila ia menolak.
function allRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const problems: string[] = [];
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const gameDir = join(dir, root);
  const maxEntries = cap('max_files') ?? Infinity;
  const maxBytes = cap('max_bytes') ?? Infinity;
  const maxPath = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;

  if (!isDir(gameDir)) {
    problems.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    const tooLong: string[] = [];
    const perTop = new Map<string, number>();
    let entries = 0;
    const stack = [''];
    while (stack.length > 0) {
      const rel = stack.pop()!;
      const shown = rel === '' ? `${root}/` : `${root}/${rel}/`;
      for (const e of readDir(rel === '' ? gameDir : join(gameDir, rel), shown, problems)) {
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        if (Buffer.byteLength(path) > maxPath) {
          tooLong.push(`dossier cap: ${root}/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes (max ${fmt(maxPath)})`);
        }
        entries++;
        const top = path.split('/')[0]!;
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) {
          dirs.push(path);
          stack.push(path);
        } else if (st.isFile()) {
          files.push({ path, bytes: st.size });
        } else {
          problems.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
        }
        if (rel !== '') perTop.set(top, (perTop.get(top) ?? 0) + 1);
      }
    }
    problems.push(...tooLong.slice(0, 5));
    if (tooLong.length > 5) {
      problems.push(`dossier cap: ... and ${fmt(tooLong.length - 5)} more paths under ${root}/ over ${fmt(maxPath)} bytes`);
    }
    if (entries > maxEntries) {
      const most = [...perTop].sort((a, b) => b[1] - a[1]).slice(0, 3)
        .map(([top, count]) => `${root}/${top}/ (${fmt(count)})`);
      problems.push(`dossier cap: ${root}/ has ${fmt(entries)} files and directories (max ${fmt(maxEntries)})${most.length > 0 ? `; the most in ${most.join(', ')}` : ''}`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > maxBytes) {
      const largest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
        .map((f) => `${root}/${f.path} (${fmt(f.bytes)} bytes)`);
      problems.push(`dossier cap: ${root}/'s files come to ${fmt(total)} bytes (max ${fmt(maxBytes)}); the largest: ${largest.join(', ')}`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (dirs.includes('index.html')) {
      problems.push(`dossier: ${root}/index.html is a directory, not the page`);
    } else if (index === undefined) {
      problems.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
    } else if (index.bytes > INDEX_HTML_MAX_BYTES) {
      problems.push(`dossier cap: ${root}/index.html is ${fmt(index.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  // screenshots/: file biasa yang namanya tidak diawali '.', urut nama,
  // seperti buildDossier membacanya.
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    problems.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shots = readDir(shotsDir, 'screenshots/', problems)
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) {
      problems.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)}): ${shots.join(', ')}`);
    }
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const bytes = lstatSync(path).size;
      if (bytes > maxShotBytes) {
        problems.push(`dossier cap: screenshots/${name} is ${fmt(bytes)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(pngHead) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
      }
    }
  }
  return problems;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  let found: string[] = [];
  try {
    found = allRefusals(outDir, 'game', caps);
  } catch {
    // Sebuah file hilang di tengah jalan: kata-kata buildDossier di bawah
    // tetap menyebut alasan penolakannya.
  }
  if (found.length === 0) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
  } else {
    console.error([
      `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`,
      ...found.map((line) => `  ${line}`),
      `(buildDossier stopped at the first it met: ${err.message})`,
    ].join('\n'));
  }
  process.exitCode = 1;
}
