import { cp, mkdir, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = new URL(".", import.meta.url).pathname;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

async function copyDir(src: string, dest: string): Promise<void> {
  await mkdir(dest, { recursive: true });
  const entries = await readdir(src, { withFileTypes: true });
  for (const e of entries) {
    const s = join(src, e.name);
    const d = join(dest, e.name);
    if (e.isDirectory()) await copyDir(s, d);
    else await cp(s, d);
  }
}

async function main(): Promise<void> {
  await mkdir(outDir, { recursive: true });
  const gameOut = join(outDir, "game");
  const shotsOut = join(outDir, "screenshots");
  await copyDir(join(root, "game"), gameOut);
  await copyDir(join(root, "screenshots"), shotsOut);
  const dossier = buildDossier(outDir, { text_max_bytes: 163840, dossier_max_bytes: 1572864 });
  await writeFile(join(outDir, "dossier.json"), dossier);
}

await main();
