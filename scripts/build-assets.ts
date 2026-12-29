import { spawnSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";
import { build } from "esbuild";
import { parseSheetCsv } from "../src/infrastructure/csv/parseSheetCsv.ts";

const root = new URL("../", import.meta.url);
const output = new URL("src/presentation/public/assets/", root);
await rm(output, { force: true, recursive: true });
await mkdir(new URL("archived/", output), { recursive: true });

for (const screen of ["web", "viewer"]) {
  const css = spawnSync(
    fileURLToPath(new URL("node_modules/.bin/tailwindcss", root)),
    [
      "-i",
      fileURLToPath(new URL(`src/presentation/${screen}/styles.css`, root)),
      "-o",
      fileURLToPath(new URL(`${screen}.css`, output)),
      "--minify",
    ],
    { stdio: "inherit" },
  );
  if (css.status !== 0) throw new Error(`${screen}のCSSを生成できませんでした`);
  await build({
    bundle: true,
    entryPoints: [
      fileURLToPath(
        new URL(`src/presentation/${screen}/browser/index.ts`, root),
      ),
    ],
    format: "iife",
    minify: true,
    outfile: fileURLToPath(new URL(`${screen}.js`, output)),
    platform: "browser",
    target: "es2022",
    tsconfig: fileURLToPath(new URL("tsconfig.browser.json", root)),
  });
}

// 旧版の年表は更新されないため、表示に必要な分だけを静的ファイルにする。
const timelines: Record<string, { title: string }> = JSON.parse(
  await readFile(new URL("app/src/v1.json", root), "utf8"),
);
const sheets = new URL("app/src/csv/v1/", root);
for (const file of await readdir(sheets)) {
  const id = file.replace(/\.csv$/, "");
  const timeline = timelines[id];
  if (!timeline) continue;
  const rows = parseSheetCsv(await readFile(new URL(file, sheets), "utf8"));
  await writeFile(
    new URL(`archived/${id}.json`, output),
    JSON.stringify({ rows, title: timeline.title }),
  );
}
