import { expect, test, vi } from "vitest";
import { SheetNotFoundError } from "@/domain/chart/sheetRepository.ts";
import { Timeline } from "@/domain/timeline/timeline.ts";
import { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import { UserId } from "@/domain/user/userId/userId.ts";
import { createTimeline, deleteTimeline } from "./timeline.ts";

const now = "2026-12-28T00:00:00.000Z";
const owner = UserId.parse("owner");
const timeline = Timeline.parse({
  createdAt: now,
  id: "2PACX-1vExample",
  title: "年表",
  userId: owner,
  version: "v2",
});
const createRepositories = () => ({
  sheetRepository: {
    find: vi.fn(async () => ({ rows: [], title: "年表" })),
  },
  timelineRepository: {
    changeOwner: vi.fn(),
    delete: vi.fn(),
    find: vi.fn(async () => timeline),
    findMany: vi.fn(),
    save: vi.fn(),
  },
});

test("公開シートのURLから年表を登録する", async () => {
  const repositories = createRepositories();
  await createTimeline(repositories, {
    getUserId: async () => owner,
    now,
    sheetUrl:
      "https://docs.google.com/spreadsheets/d/e/2PACX-1vExample/pubhtml?gid=0",
  });
  expect(repositories.timelineRepository.save).toHaveBeenCalledWith(timeline);
});

test.each([
  "https://docs.google.com/spreadsheets/d/2PACX-1vExample/edit",
  "https://example.com/spreadsheets/d/e/2PACX-1vExample/pubhtml",
])("公開URLでなければ、シートを取得しない: %s", async (sheetUrl) => {
  const repositories = createRepositories();
  await expect(
    createTimeline(repositories, {
      getUserId: async () => owner,
      now,
      sheetUrl,
    }),
  ).rejects.toThrow("URL形式が異なっています");
  expect(repositories.sheetRepository.find).not.toHaveBeenCalled();
});

test("シートが非公開なら、ゲストの利用者を作らない", async () => {
  const repositories = createRepositories();
  repositories.sheetRepository.find.mockRejectedValue(new SheetNotFoundError());
  const getUserId = vi.fn(async () => owner);
  await expect(
    createTimeline(repositories, {
      getUserId,
      now,
      sheetUrl:
        "https://docs.google.com/spreadsheets/d/e/2PACX-1vExample/pubhtml",
    }),
  ).rejects.toThrow("ウェブに公開されていること");
  expect(getUserId).not.toHaveBeenCalled();
});

test("他の利用者の年表は削除できない", async () => {
  const repositories = createRepositories();
  await expect(
    deleteTimeline(repositories, {
      id: TimelineId.parse(timeline.id),
      userId: UserId.parse("other"),
    }),
  ).rejects.toThrow("権限がありません");
  expect(repositories.timelineRepository.delete).not.toHaveBeenCalled();
});
