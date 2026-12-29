// firebase:exportで作ったSQLファイルを、D1へ順に取り込む。--localを付けると手元のD1へ取り込む。
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import config from "../cloudflare.config.ts";

// 1回のコマンドへ渡せる長さに収める。
const statementsPerRequest = 50;

const { values } = parseArgs({
  options: {
    local: { default: false, type: "boolean" },
    "persist-to": { type: "string" },
  },
});
const databaseId = config.worker.env.DB.id;
if (!databaseId) throw new Error("cloudflare.config.tsにD1のIDがありません");
const statements = (await readFile("tmp/firebase.sql", "utf8"))
  .split("\n")
  .filter(Boolean);
for (let start = 0; start < statements.length; start += statementsPerRequest) {
  const end = Math.min(start + statementsPerRequest, statements.length);
  const result = spawnSync(
    "node_modules/.bin/cf",
    [
      "d1",
      "raw",
      databaseId,
      "--sql",
      statements.slice(start, end).join("\n"),
      ...(values.local ? ["--local"] : []),
      ...(values["persist-to"] ? ["--persist-to", values["persist-to"]] : []),
    ],
    { encoding: "utf8" },
  );
  // 結果には個人情報が含まれうるため、エラーだけを表示する。
  if (result.status !== 0)
    throw new Error(
      `${start + 1}件目からの取り込みに失敗しました: ${result.stderr}`,
    );
  console.log(`${end} / ${statements.length}`);
}
