import { z } from "zod";
import { Sheet } from "@/domain/chart/sheet.ts";
import {
  type ISheetRepository,
  SheetNotFoundError,
} from "@/domain/chart/sheetRepository.ts";
import type { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";

const freshMilliseconds = 60_000;
const retentionSeconds = 86_400;
const CachedSheet = z.object({ fetchedAt: z.number(), sheet: Sheet });

// 古いデータをすぐに返し、裏で取得し直す。シートの取得を待たせないためである。
export function createCachedSheetRepository({
  cache,
  now,
  sheetRepository,
  waitUntil,
}: {
  cache: Pick<Cache, "delete" | "match" | "put">;
  now: () => number;
  sheetRepository: ISheetRepository;
  waitUntil: (promise: Promise<unknown>) => void;
}): ISheetRepository {
  async function refresh(id: TimelineId, key: string): Promise<Sheet> {
    try {
      const sheet = await sheetRepository.find(id);
      waitUntil(
        cache.put(
          key,
          Response.json(
            { fetchedAt: now(), sheet },
            { headers: { "Cache-Control": `max-age=${retentionSeconds}` } },
          ),
        ),
      );
      return sheet;
    } catch (error) {
      // 公開を止めたシートを表示し続けない。
      if (error instanceof SheetNotFoundError) await cache.delete(key);
      throw error;
    }
  }
  return {
    async find(id) {
      const key = `https://sheets.internal/${id}`;
      const cached = CachedSheet.safeParse(
        await (await cache.match(key))?.json(),
      );
      if (!cached.success) return refresh(id, key);
      if (now() - cached.data.fetchedAt > freshMilliseconds)
        waitUntil(
          refresh(id, key).catch(() => {
            console.warn("sheet_refresh_failed", { id });
          }),
        );
      return cached.data.sheet;
    },
  };
}
