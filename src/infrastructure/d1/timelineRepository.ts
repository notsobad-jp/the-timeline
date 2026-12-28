import { DomainError } from "@/domain/shared/domainError.ts";
import { Timeline } from "@/domain/timeline/timeline.ts";
import type { ITimelineRepository } from "@/domain/timeline/timelineRepository.ts";

type TimelineRow = {
  created_at: string;
  id: string;
  title: string;
  user_id: string;
  version: string;
};

const columns = "id, user_id, title, version, created_at";

function toTimeline(row: TimelineRow): Timeline {
  return Timeline.parse({
    createdAt: row.created_at,
    id: row.id,
    title: row.title,
    userId: row.user_id,
    version: row.version,
  });
}

export function createD1TimelineRepository(
  db: D1Database,
): ITimelineRepository {
  return {
    async changeOwner(from, to) {
      await db
        .prepare("UPDATE timelines SET user_id = ? WHERE user_id = ?")
        .bind(to, from)
        .run();
    },
    async delete(timeline) {
      const result = await db
        .prepare("DELETE FROM timelines WHERE id = ? AND user_id = ?")
        .bind(timeline.id, timeline.userId)
        .run();
      if (result.meta.changes === 0)
        throw new DomainError("年表が見つかりません。");
    },
    async find(id) {
      const row = await db
        .prepare(`SELECT ${columns} FROM timelines WHERE id = ?`)
        .bind(id)
        .first<TimelineRow>();
      if (!row) throw new DomainError("年表が見つかりません。");
      return toTimeline(row);
    },
    async findMany({ limit, offset, userId }) {
      const order = "ORDER BY created_at DESC, id LIMIT ? OFFSET ?";
      const statement = userId
        ? db
            .prepare(
              `SELECT ${columns} FROM timelines WHERE user_id = ? ${order}`,
            )
            .bind(userId, limit, offset)
        : db
            .prepare(`SELECT ${columns} FROM timelines ${order}`)
            .bind(limit, offset);
      return (await statement.all<TimelineRow>()).results.map(toTimeline);
    },
    async save(timeline) {
      // 所有者の確認と保存を1文で行い、同時に登録されても上書きしない。
      const result = await db
        .prepare(
          `INSERT INTO timelines (${columns}) VALUES (?, ?, ?, ?, ?)
          ON CONFLICT (id) DO UPDATE SET
            title = excluded.title,
            version = excluded.version,
            created_at = excluded.created_at
          WHERE timelines.user_id = excluded.user_id`,
        )
        .bind(
          timeline.id,
          timeline.userId,
          timeline.title,
          timeline.version,
          timeline.createdAt,
        )
        .run();
      if (result.meta.changes === 0)
        throw new DomainError(
          "このシートはすでに登録されているようです。コピーして新しいシートを作成するか、ログインアカウントを確認してください。",
        );
    },
  };
}
