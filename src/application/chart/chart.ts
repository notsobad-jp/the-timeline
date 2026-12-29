import { Chart } from "@/domain/chart/chart.ts";
import type { ISheetRepository } from "@/domain/chart/sheetRepository.ts";
import type { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";

export async function getChart(
  { sheetRepository }: { sheetRepository: ISheetRepository },
  { id, now }: { id: TimelineId; now: string },
): Promise<Chart> {
  return Chart.create(await sheetRepository.find(id), { now });
}
