import { Sheet } from "@/domain/chart/sheet.ts";
import {
  type ISheetRepository,
  SheetNotFoundError,
} from "@/domain/chart/sheetRepository.ts";

export function createArchivedSheetRepository(
  assets: Fetcher,
): ISheetRepository {
  return {
    async find(id) {
      const response = await assets.fetch(
        `https://assets.internal/assets/archived/${id}.json`,
      );
      if (!response.ok) {
        await response.body?.cancel();
        throw new SheetNotFoundError();
      }
      return Sheet.parse(await response.json());
    },
  };
}
