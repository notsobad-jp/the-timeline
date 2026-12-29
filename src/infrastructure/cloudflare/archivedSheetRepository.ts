import { Sheet } from "@/domain/chart/sheet.ts";
import {
  type ISheetRepository,
  SheetNotFoundError,
} from "@/domain/chart/sheetRepository.ts";

type Assets = Readonly<{ fetch: (path: string) => Promise<Response> }>;

export function createArchivedSheetRepository(
  assets: Assets,
): ISheetRepository {
  return {
    async find(id) {
      const response = await assets.fetch(`/assets/archived/${id}.json`);
      if (!response.ok) {
        await response.body?.cancel();
        throw new SheetNotFoundError();
      }
      return Sheet.parse(await response.json());
    },
  };
}
