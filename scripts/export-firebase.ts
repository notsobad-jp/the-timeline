// Firebaseの利用者と年表を読み取り、D1へ取り込むSQLファイルを作る。Firebaseへは書き込まない。
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { importPKCS8, SignJWT } from "jose";
import { z } from "zod";
import {
  createImportSql,
  type FirebaseUser,
  type FirestoreDocument,
} from "./firebaseSql.ts";

const outputPath = "tmp/firebase.sql";
const ServiceAccount = z.object({
  client_email: z.string(),
  private_key: z.string(),
  project_id: z.string(),
});

const [credentialPath] = process.argv.slice(2);
if (!credentialPath)
  throw new Error(
    "使い方: pnpm firebase:export <サービスアカウントのJSONファイル>",
  );
const account = ServiceAccount.parse(
  JSON.parse(await readFile(credentialPath, "utf8")),
);
const accessToken = await fetchAccessToken();

const users = await fetchAll<FirebaseUser>({
  pageParameter: "nextPageToken",
  resultKey: "users",
  url: `https://identitytoolkit.googleapis.com/v1/projects/${account.project_id}/accounts:batchGet?maxResults=1000`,
});
const documents = await fetchAll<FirestoreDocument>({
  pageParameter: "pageToken",
  resultKey: "documents",
  url: `https://firestore.googleapis.com/v1/projects/${account.project_id}/databases/(default)/documents/timelines?pageSize=300`,
});
const { counts, sql } = createImportSql(users, documents);
await mkdir("tmp", { recursive: true });
await writeFile(outputPath, sql, { mode: 0o600 });
console.log(JSON.stringify({ ...counts, outputPath }));

async function fetchAccessToken(): Promise<string> {
  const tokenUrl = "https://oauth2.googleapis.com/token";
  const assertion = await new SignJWT({
    scope: "https://www.googleapis.com/auth/cloud-platform",
  })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(account.client_email)
    .setAudience(tokenUrl)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(await importPKCS8(account.private_key, "RS256"));
  const response = await fetch(tokenUrl, {
    body: new URLSearchParams({
      assertion,
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    }),
    method: "POST",
  });
  if (!response.ok)
    throw new Error(`Googleの認証に失敗しました: ${response.status}`);
  return z.object({ access_token: z.string() }).parse(await response.json())
    .access_token;
}

async function fetchAll<Item>({
  pageParameter,
  resultKey,
  url,
}: {
  pageParameter: string;
  resultKey: string;
  url: string;
}): Promise<Item[]> {
  const items: Item[] = [];
  const pageUrl = new URL(url);
  for (;;) {
    const response = await fetch(pageUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!response.ok)
      throw new Error(`${resultKey}を取得できませんでした: ${response.status}`);
    const page = (await response.json()) as { nextPageToken?: string } & Record<
      string,
      Item[] | undefined
    >;
    items.push(...(page[resultKey] ?? []));
    if (!page.nextPageToken) return items;
    pageUrl.searchParams.set(pageParameter, String(page.nextPageToken));
  }
}
