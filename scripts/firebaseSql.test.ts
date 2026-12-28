import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { createImportSql, type FirestoreDocument } from "./firebaseSql.ts";

const createdAt = String(Date.parse("2020-01-01T00:00:00Z"));

function timeline(id: string, userId: string, title: string) {
  return {
    fields: {
      createdAt: { timestampValue: "2020-02-03T04:05:06.123456Z" },
      title: { stringValue: title },
      userId: { stringValue: userId },
      version: { stringValue: "v2" },
    },
    name: `projects/p/databases/(default)/documents/timelines/${id}`,
  } satisfies FirestoreDocument;
}

test("メールアドレスのある利用者とすべての年表を、繰り返し取り込める", () => {
  const db = new DatabaseSync(":memory:");
  for (const file of readdirSync("db/migrations").sort())
    db.exec(readFileSync(`db/migrations/${file}`, "utf8"));
  db.exec(
    `INSERT INTO "user" VALUES ('new-user', '', 'moved@example.com', 1, NULL, 0, '', '')`,
  );

  const { counts, sql } = createImportSql(
    [
      { createdAt, email: "User@example.com", localId: "mail-user" },
      {
        createdAt,
        localId: "sns-user",
        providerUserInfo: [{ email: "moved@example.com" }],
      },
      { createdAt, localId: "guest" },
    ],
    [
      timeline("timeline-mail", "mail-user", "it's; 年表\n1"),
      timeline("timeline-sns", "sns-user", "年表2"),
      timeline("timeline-guest", "guest", "年表3"),
      { name: "projects/p/databases/(default)/documents/timelines/broken" },
    ],
  );
  db.exec(sql);
  db.exec(sql);

  expect(counts).toEqual({
    migratedUsers: 2,
    skippedTimelines: 1,
    skippedUsers: 1,
    timelines: 3,
  });
  expect(
    db
      .prepare('SELECT id, email FROM "user" ORDER BY id')
      .all()
      .map((row) => ({ ...row })),
  ).toEqual([
    { email: "user@example.com", id: "mail-user" },
    { email: "moved@example.com", id: "new-user" },
  ]);
  expect(
    db
      .prepare("SELECT id, title, user_id FROM timelines ORDER BY id")
      .all()
      .map((row) => ({ ...row })),
  ).toEqual([
    { id: "timeline-guest", title: "年表3", user_id: "guest" },
    { id: "timeline-mail", title: "it's; 年表 1", user_id: "mail-user" },
    { id: "timeline-sns", title: "年表2", user_id: "new-user" },
  ]);
});
