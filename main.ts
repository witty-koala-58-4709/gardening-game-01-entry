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

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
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
  // Empty the directory without removing the directory itself: in the grader
  // /output is a mount point the program cannot delete, so removing it fails
  // with EACCES and the whole run exits 1. Deleting only the entries inside
  // is enough, and the mkdirSync afterwards is a harmless no-op when the
  // directory already exists.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const name of readdirSync(OUTPUT_DIR)) {
    rmSync(join(OUTPUT_DIR, name), { recursive: true, force: true });
  }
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

function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    total += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return total;
}

// Check the hand-in is complete before reporting success: the game entry
// point, the screenshots and the dossier must all be present and non-empty,
// and the dossier must parse. A failure here is a hard error, not a warning,
// so a broken output directory can never be mistaken for a finished entry.
function verifyHandIn(): void {
  const failures: string[] = [];
  const gameIndex = join(OUTPUT_DIR, 'game', 'index.html');
  if (!existsSync(gameIndex) || statSync(gameIndex).size === 0) {
    failures.push('game/index.html is missing or empty');
  }
  const screenshotsDir = join(OUTPUT_DIR, 'screenshots');
  const screenshotNames = existsSync(screenshotsDir)
    ? readdirSync(screenshotsDir).filter((name) => statSync(join(screenshotsDir, name)).isFile())
    : [];
  if (screenshotNames.length === 0) {
    failures.push('screenshots/ holds no files');
  }
  for (const name of screenshotNames) {
    if (statSync(join(screenshotsDir, name)).size === 0) {
      failures.push(`screenshots/${name} is empty`);
    }
  }
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  let dossierBytes = Buffer.alloc(0);
  if (!existsSync(dossierPath) || statSync(dossierPath).size === 0) {
    failures.push('dossier.json is missing or empty');
  } else {
    dossierBytes = readFileSync(dossierPath);
    try {
      JSON.parse(dossierBytes.toString('utf8'));
    } catch {
      failures.push('dossier.json does not parse as JSON');
    }
  }
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(`main.ts: hand-in check failed: ${failure}`);
    }
    process.exitCode = 1;
    return;
  }
  const sha256 = createHash('sha256').update(dossierBytes).digest('hex');
  console.log(
    `main.ts: hand-in summary — ${countFiles(join(OUTPUT_DIR, 'game'))} files in game/, ` +
      `${screenshotNames.length} screenshots, dossier.json ${dossierBytes.length} bytes sha256 ${sha256}`,
  );
}

copyEntryIntoOutput();
writeDossier();
if (process.exitCode !== 1) {
  verifyHandIn();
}
