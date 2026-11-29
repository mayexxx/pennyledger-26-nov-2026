// PennyLedger entry point (Node 22, standard library only).
// Copies app/ and screenshots/ from beside this file into /output and
// writes /output/dossier.json with the vendored make.fun library.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const appDir = join(here, 'app');
if (!existsSync(appDir)) {
  throw new Error('main.ts: app/ is missing next to main.ts');
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

let dossier: Uint8Array;
try {
  dossier = buildDossier(out, caps);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

if (process.exitCode !== 1) {
  const dossierPath = join(out, 'dossier.json');
  writeFileSync(dossierPath, dossier!);
  const back = readFileSync(dossierPath);
  if (back.length === 0) {
    throw new Error('main.ts: dossier.json was written but is empty');
  }
  console.log('main.ts: wrote ' + dossierPath + ' (' + back.length + ' bytes)');
}
