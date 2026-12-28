import {
  type ISheetRepository,
  SheetNotFoundError,
} from "@/domain/chart/sheetRepository.ts";
import { DomainError } from "@/domain/shared/domainError.ts";
import { Timeline, TimelineToCreate } from "@/domain/timeline/timeline.ts";
import { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import type { ITimelineRepository } from "@/domain/timeline/timelineRepository.ts";
import type { UserId } from "@/domain/user/userId/userId.ts";

const pageSize = 10;

type Repositories = {
  sheetRepository: ISheetRepository;
  timelineRepository: ITimelineRepository;
};

export async function createTimeline(
  { sheetRepository, timelineRepository }: Repositories,
  input: {
    // シートを確認できるまで、ゲストの利用者を作らない。
    getUserId: () => Promise<UserId>;
    now: string;
    sheetUrl: string;
  },
): Promise<Timeline> {
  const id = TimelineId.safeParse(
    input.sheetUrl.match(
      /^https:\/\/docs\.google\.com\/spreadsheets\/d\/e\/([^/]+)\/pubhtml/,
    )?.[1],
  );
  if (!id.success)
    throw new DomainError(
      "URL形式が異なっています。スプレッドシートのウェブ公開URLが正しく入力されていることをご確認ください。",
    );
  const title = await findTitle(sheetRepository, id.data);
  const timeline = Timeline.create(
    TimelineToCreate.parse({
      createdAt: input.now,
      id: id.data,
      title,
      userId: await input.getUserId(),
    }),
  );
  await timelineRepository.save(timeline);
  return timeline;
}

export async function findTimelines(
  { timelineRepository }: Pick<Repositories, "timelineRepository">,
  { page, userId }: { page: number; userId?: UserId },
): Promise<{ hasNext: boolean; timelines: Timeline[] }> {
  // 1件多く取得して、次のページの有無を確認する。
  const timelines = await timelineRepository.findMany({
    limit: pageSize + 1,
    offset: (page - 1) * pageSize,
    userId,
  });
  return {
    hasNext: timelines.length > pageSize,
    timelines: timelines.slice(0, pageSize),
  };
}

export async function updateTimelineTitle(
  { sheetRepository, timelineRepository }: Repositories,
  { id, userId }: { id: TimelineId; userId: UserId },
): Promise<void> {
  const timeline = await timelineRepository.find(id);
  Timeline.assertOwnedBy(timeline, userId);
  if (timeline.version !== "v2")
    throw new DomainError("旧バージョンの年表は更新できません。");
  const title = await findTitle(sheetRepository, id);
  await timelineRepository.save(Timeline.parse({ ...timeline, title }));
}

export async function deleteTimeline(
  { timelineRepository }: Pick<Repositories, "timelineRepository">,
  { id, userId }: { id: TimelineId; userId: UserId },
): Promise<void> {
  const timeline = await timelineRepository.find(id);
  Timeline.assertOwnedBy(timeline, userId);
  await timelineRepository.delete(timeline);
}

async function findTitle(sheetRepository: ISheetRepository, id: TimelineId) {
  try {
    return (await sheetRepository.find(id)).title;
  } catch (error) {
    if (error instanceof SheetNotFoundError)
      throw new DomainError(
        "スプレッドシートの読み込みに失敗しました。シートがウェブに公開されていることをご確認ください。",
      );
    throw error;
  }
}
