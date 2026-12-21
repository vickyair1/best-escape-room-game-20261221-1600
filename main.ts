// Hand-in entry point: stage the game bundle and its screenshots into the
// output directory, then emit the dossier describing what was staged.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// Anchor every source path to this file so the program works from any cwd.
const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

// One staging step per tree keeps the missing-source check and the copy
// together, so both trees are validated and staged identically.
function stageTree(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) {
    console.error(`missing required directory: ${from}`);
    process.exit(1);
  }
  mkdirSync(join(outDir, name), { recursive: true });
  cpSync(from, join(outDir, name), { recursive: true });
}

stageTree("game");
stageTree("screenshots");

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(outDir, caps);
// buildDossier returns canonical JSON bytes; write them verbatim so the
// gate's byte-for-byte rebuild comparison matches.
writeFileSync(join(outDir, "dossier.json"), dossier);
