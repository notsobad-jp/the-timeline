import { type ChildProcess, spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { afterAll, beforeAll, expect, test } from "vitest";

const id = "2PACX-1vTestTimeline";
const maliciousTitle = "</script><script>alert(1)</script>";
const csv = `year,month,day,title,group\n2020,1,2,${maliciousTitle},A\n`;

let external: Server;
let externalUrl: string;
let workdir: string;
let combined: Worker;
let separated: Worker;
const emails: { text: string; to: string[] }[] = [];

type Worker = { child: ChildProcess; origin: string };

beforeAll(async () => {
  workdir = await mkdtemp(join(tmpdir(), "the-timeline-test-"));
  external = createServer(async (request, response) => {
    if (request.url === "/emails") {
      const chunks: Buffer[] = [];
      for await (const chunk of request) chunks.push(Buffer.from(chunk));
      emails.push(JSON.parse(Buffer.concat(chunks).toString()));
      response.end("{}");
      return;
    }
    if (request.url !== `/spreadsheets/d/e/${id}/pub?output=csv`) {
      response.statusCode = 404;
      response.end();
      return;
    }
    response.setHeader("Content-Type", "text/csv");
    response.setHeader(
      "Content-Disposition",
      `attachment; filename="x.csv"; filename*=UTF-8''${encodeURIComponent("模擬年表 - Sheet1.csv")}`,
    );
    response.end(csv);
  });
  external.listen(0, "127.0.0.1");
  await new Promise((resolve) => external.once("listening", resolve));
  externalUrl = `http://127.0.0.1:${(external.address() as AddressInfo).port}`;

  const envFile = join(workdir, ".env");
  await writeFile(
    envFile,
    "BETTER_AUTH_SECRET=local-secret-local-secret-local-secret\nRESEND_API_KEY=local\n",
  );
  const migration = spawn(
    "pnpm",
    [
      ...["exec", "wrangler", "d1", "migrations", "apply", "DB", "--local"],
      ...["--persist-to", workdir],
    ],
    { stdio: "ignore" },
  );
  expect(await new Promise((resolve) => migration.once("close", resolve))).toBe(
    0,
  );
  combined = await startWorker(8797, envFile);
  separated = await startWorker(8798, envFile, [
    "WEB_ORIGIN:http://localhost:8798",
    "VIEWER_ORIGIN:http://127.0.0.1:8798",
  ]);
});

afterAll(async () => {
  for (const worker of [combined, separated])
    if (worker?.child.pid) process.kill(-worker.child.pid, "SIGTERM");
  external?.close();
  await delay(500);
  await rm(workdir, { force: true, recursive: true });
});

test("ゲストが作った年表を、メールログイン後も管理できる", async () => {
  const guest = new Browser(combined.origin);
  const created = await guest.post("/create", {
    sheetUrl: `https://docs.google.com/spreadsheets/d/e/${id}/pubhtml`,
  });
  expect(created.headers.get("location")).toBe("/mypage?notice=created");
  expect(await (await guest.get("/mypage")).text()).toContain("模擬年表");

  await guest.post("/login", { email: "User@Example.com" });
  expect(emails.at(-1)?.to).toEqual(["user@example.com"]);
  const link = emails.at(-1)!.text.match(/http\S+/)![0];
  const verified = await guest.get(link);
  expect(verified.headers.get("location")).toContain("notice=loggedIn");
  const mypage = await (await guest.get("/mypage")).text();
  expect(mypage).toContain("user@example.com");
  expect(mypage).toContain("模擬年表");
  // リンクは一度しか使えない。
  const reused = await new Browser(combined.origin).get(link);
  expect(reused.headers.get("location")).toContain("/login?error=");

  const other = new Browser(combined.origin);
  await other.post("/create", {
    sheetUrl: `https://docs.google.com/spreadsheets/d/e/${id}/pubhtml`,
  });
  await other.post(`/timelines/${id}/delete`, {});
  expect(await (await guest.get("/mypage")).text()).toContain("模擬年表");

  await guest.post(`/timelines/${id}/delete`, {});
  expect(await (await guest.get("/mypage")).text()).not.toContain("模擬年表");
});

test("外部サイトからの送信と、公開していない認証の操作を受け付けない", async () => {
  const forged = await fetch(`${combined.origin}/create`, {
    body: new URLSearchParams({ sheetUrl: "x" }),
    headers: { Origin: "https://attacker.example" },
    method: "POST",
  });
  expect(forged.status).toBe(403);
  const direct = await fetch(`${combined.origin}/api/auth/sign-in/anonymous`, {
    body: "{}",
    headers: {
      "Content-Type": "application/json",
      Origin: combined.origin,
    },
    method: "POST",
  });
  expect(direct.status).toBe(404);
});

test("公開環境では、管理画面と年表を別のドメインに分ける", async () => {
  const viewerOrigin = "http://127.0.0.1:8798";
  const chart = await fetch(`${viewerOrigin}/${id}`);
  const html = await chart.text();
  expect(chart.status).toBe(200);
  // ほかのサイトへ埋め込めるよう、frameの制限を付けない。
  expect(chart.headers.has("content-security-policy")).toBe(false);
  expect(html).toContain("模擬年表");
  expect(html).not.toContain(maliciousTitle);

  expect((await fetch(`${separated.origin}/${id}`)).status).toBe(404);
  expect((await fetch(`${viewerOrigin}/mypage`)).status).toBe(404);
  expect((await fetch(`${viewerOrigin}/${id}-unknown`)).status).toBe(404);
  const top = await fetch(separated.origin);
  expect(top.headers.get("content-security-policy")).toContain("'none'");
});

class Browser {
  readonly #cookies = new Map<string, string>();
  readonly #origin: string;
  constructor(origin: string) {
    this.#origin = origin;
  }
  get(path: string) {
    return this.#request(path);
  }
  post(path: string, fields: Record<string, string>) {
    return this.#request(path, {
      body: new URLSearchParams(fields),
      headers: { Origin: this.#origin },
      method: "POST",
    });
  }
  async #request(path: string, init: RequestInit = {}) {
    const headers = new Headers(init.headers);
    headers.set(
      "Cookie",
      [...this.#cookies].map((pair) => pair.join("=")).join("; "),
    );
    const response = await fetch(new URL(path, this.#origin), {
      ...init,
      headers,
      redirect: "manual",
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [, name, value] = cookie.match(/^([^=]+)=([^;]*)/)!;
      if (/max-age=0/i.test(cookie)) this.#cookies.delete(name!);
      else this.#cookies.set(name!, value!);
    }
    return response;
  }
}

async function startWorker(
  port: number,
  envFile: string,
  variables: string[] = [],
): Promise<Worker> {
  const child = spawn(
    "pnpm",
    [
      ...["exec", "wrangler", "dev", "--port", String(port)],
      ...["--ip", "0.0.0.0", "--inspector-port", "0"],
      ...["--env-file", envFile, "--persist-to", join(workdir)],
      ...[
        `RESEND_API_URL:${externalUrl}`,
        `SHEETS_URL:${externalUrl}`,
        ...variables,
      ].flatMap((variable) => ["--var", variable]),
    ],
    { detached: true, stdio: ["ignore", "pipe", "pipe"] },
  );
  let output = "";
  child.stdout?.on("data", (chunk) => (output += chunk));
  child.stderr?.on("data", (chunk) => (output += chunk));
  const origin = `http://localhost:${port}`;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (child.exitCode !== null) break;
    if (await fetch(origin).catch(() => undefined)) return { child, origin };
    await delay(500);
  }
  throw new Error(`Workerを起動できませんでした\n${output}`);
}
