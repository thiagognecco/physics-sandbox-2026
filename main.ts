// Hillscrap entry build: copies game/ and screenshots/ to output and writes dossier.json.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function shotImages(root: string): string[] {
  const dir = join(root, 'screenshots');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => !n.startsWith('.') && /\.(png|jpe?g)$/i.test(n))
    .sort();
}

function assertScreenshotsPresent(srcRoot: string): void {
  const shots = shotImages(srcRoot);
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(
      `screenshots/ must have 3 or 4 PNG/JPEG images (found ${shots.length}: ${shots.join(', ') || 'none'})`,
    );
  }
}

const screenshotNames = shotImages(here);
assertScreenshotsPresent(here);
console.log(`screenshots/: ${screenshotNames.join(', ')} (cover: ${screenshotNames[0]})`);

try {
  const bytes = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), bytes);
  console.log(`Wrote ${join(out, 'dossier.json')} (${bytes.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`buildDossier refused: ${err.message}`);
  process.exitCode = 1;
}