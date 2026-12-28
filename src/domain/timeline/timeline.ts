import { z } from "zod";
import { DomainError } from "@/domain/shared/domainError.ts";
import { UserId } from "@/domain/user/userId/userId.ts";
import { TimelineId } from "./timelineId/timelineId.ts";

const TimelineSchema = z.object({
  createdAt: z.iso.datetime(),
  id: TimelineId,
  title: z.string(),
  userId: UserId,
  // v1はリポジトリに保存したシート、v2は公開シートから表示する。
  version: z.enum(["v1", "v2"]),
});
const ReadonlyTimeline = TimelineSchema.brand<"Timeline">().readonly();
export type Timeline = z.infer<typeof ReadonlyTimeline>;

export const TimelineToCreate = TimelineSchema.omit({ version: true })
  .brand<"TimelineToCreate">()
  .readonly();
export type TimelineToCreate = z.infer<typeof TimelineToCreate>;

function create(input: TimelineToCreate): Timeline {
  return ReadonlyTimeline.parse({ ...input, version: "v2" });
}

function assertOwnedBy(timeline: Timeline, userId: UserId): void {
  if (timeline.userId !== userId)
    throw new DomainError("この年表を操作する権限がありません。");
}

export const Timeline = Object.assign(ReadonlyTimeline, {
  assertOwnedBy,
  create,
});
