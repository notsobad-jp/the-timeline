import type { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import type { Sheet } from "./sheet.ts";

export interface ISheetRepository {
  find(id: TimelineId): Promise<Sheet>;
}

// シートが存在しない、またはウェブに公開されていない。
export class SheetNotFoundError extends Error {}
