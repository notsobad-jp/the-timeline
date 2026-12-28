import { Timeline } from "@/domain/timeline/timeline.ts";
import { Email } from "@/domain/user/email/email.ts";
import { UserId } from "@/domain/user/userId/userId.ts";

export type FirebaseUser = Readonly<{
  createdAt: string;
  email?: string;
  emailVerified?: boolean;
  localId: string;
  providerUserInfo?: readonly { email?: string }[];
}>;

export type FirestoreDocument = Readonly<{
  fields?: Readonly<
    Record<string, { stringValue?: string; timestampValue?: string }>
  >;
  name: string;
}>;

// メールアドレスのある利用者だけを移し、年表はすべて移す。
export function createImportSql(
  users: readonly FirebaseUser[],
  documents: readonly FirestoreDocument[],
) {
  const emails = new Map<string, Email>();
  const statements: string[] = [];
  let skippedTimelines = 0;
  for (const user of users) {
    const email = Email.safeParse(
      user.email ?? user.providerUserInfo?.find(({ email }) => email)?.email,
    );
    if (!email.success) continue;
    const id = UserId.parse(user.localId);
    const createdAt = quote(new Date(Number(user.createdAt)).toISOString());
    emails.set(id, email.data);
    statements.push(
      `INSERT INTO "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt") VALUES (${quote(id)}, '', ${quote(email.data)}, ${user.emailVerified ? 1 : 0}, ${createdAt}, ${createdAt}) ON CONFLICT DO NOTHING;`,
    );
  }

  for (const { fields, name } of documents) {
    const createdAt = fields?.createdAt?.timestampValue;
    const timeline = Timeline.safeParse({
      createdAt: createdAt && new Date(createdAt).toISOString(),
      id: name.split("/").at(-1),
      title: fields?.title?.stringValue ?? "",
      userId: fields?.userId?.stringValue,
      version: fields?.version?.stringValue === "v2" ? "v2" : "v1",
    });
    if (!timeline.success) {
      skippedTimelines += 1;
      continue;
    }
    const { data } = timeline;
    const email = emails.get(data.userId);
    // 取り込み前に同じメールアドレスで登録済みなら、その利用者へ引き継ぐ。
    const owner = email
      ? `COALESCE((SELECT "id" FROM "user" WHERE "email" = ${quote(email)}), ${quote(data.userId)})`
      : quote(data.userId);
    statements.push(
      `INSERT INTO timelines (id, user_id, title, version, created_at) VALUES (${quote(data.id)}, ${owner}, ${quote(data.title)}, ${quote(data.version)}, ${quote(data.createdAt)}) ON CONFLICT (id) DO UPDATE SET user_id = excluded.user_id, title = excluded.title, version = excluded.version, created_at = excluded.created_at;`,
    );
  }
  return {
    counts: {
      migratedUsers: emails.size,
      skippedTimelines,
      skippedUsers: users.length - emails.size,
      timelines: documents.length - skippedTimelines,
    },
    sql: `${statements.join("\n")}\n`,
  };
}

function quote(value: string): string {
  // SQLiteの文字列にはNUL文字を含められない。改行は1行1文を保つため空白にする。
  return `'${value
    .replaceAll("\0", "")
    .replaceAll(/[\r\n]+/g, " ")
    .replaceAll("'", "''")}'`;
}
