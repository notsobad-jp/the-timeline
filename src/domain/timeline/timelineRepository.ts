import type { UserId } from "@/domain/user/userId/userId.ts";
import type { Timeline } from "./timeline.ts";
import type { TimelineId } from "./timelineId/timelineId.ts";

export interface ITimelineRepository {
  changeOwner(from: UserId, to: UserId): Promise<void>;
  delete(timeline: Timeline): Promise<void>;
  find(id: TimelineId): Promise<Timeline>;
  findMany(condition: {
    limit: number;
    offset: number;
    userId?: UserId;
  }): Promise<Timeline[]>;
  // 同じIDを別の利用者が登録済みなら、DomainErrorにする。
  save(timeline: Timeline): Promise<void>;
}
