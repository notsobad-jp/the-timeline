import { expect, test, vi } from "vitest";
import { SheetNotFoundError } from "@/domain/chart/sheetRepository.ts";
import { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import { createCachedSheetRepository } from "./cachedSheetRepository.ts";

const id = TimelineId.parse("2PACX-1vExample");

test("古いシートを返しながら更新し、公開が止まったら表示をやめる", async () => {
  const entries = new Map<string, Response>();
  const pending: Promise<unknown>[] = [];
  let time = 0;
  const find = vi.fn(async () => ({ rows: [], title: `${time}` }));
  const repository = createCachedSheetRepository({
    cache: {
      delete: async (key) => entries.delete(String(key)),
      match: async (key) => entries.get(String(key))?.clone(),
      put: async (key, response) => {
        entries.set(String(key), response);
      },
    },
    now: () => time,
    sheetRepository: { find },
    waitUntil: (promise) => pending.push(promise),
  });
  const read = async () => {
    const { title } = await repository.find(id);
    await Promise.all(pending);
    return title;
  };
  expect(await read()).toBe("0");
  time = 30_000;
  expect(await read()).toBe("0");
  expect(find).toHaveBeenCalledTimes(1);
  time = 90_000;
  expect(await read()).toBe("0");
  expect(await read()).toBe("90000");
  time = 200_000;
  find.mockRejectedValue(new SheetNotFoundError());
  expect(await read()).toBe("90000");
  await expect(read()).rejects.toThrow(SheetNotFoundError);
});
