// main.ts — Sunnybrook Garden's hand-in program (Node 22, standard library only).
//
// The game lives in game/ beside this file: plain static files a desktop
// browser loads offline (game/index.html plus its classic scripts and one
// stylesheet, no library and no network request). This program hands it in:
// it copies game/ and screenshots/ into /output (or $MAKEFUN_OUTPUT_DIR
// outside the grader) and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library.
//
// Run it locally to check the entry before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Run it twice: both runs must write byte-identical output.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, as the kit's gate states them: the dossier text is
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, game/ holds at
// most 993 files and directories and 48 MiB in all, and no path under game/
// is longer than 1000 bytes. buildDossier refuses an entry that breaks one.
const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  // Start from a clean output directory so a stale file from an earlier run
  // can never leak into this one and break byte-identity between runs.
  rmSync(OUTPUT_DIR, { recursive: true, force: true });
  mkdirSync(OUTPUT_DIR, { recursive: true });
  cpSync(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'), { recursive: true });
  mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  if (existsSync(join(REPO_ROOT, 'screenshots'))) {
    cpSync(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'), { recursive: true });
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), buildDossier(OUTPUT_DIR, DOSSIER_CAPS));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

copyEntryIntoOutput();
writeDossier();
if (process.exitCode !== 1) {
  console.log(`main.ts: wrote ${OUTPUT_DIR}/dossier.json from game/ and screenshots/`);
}
