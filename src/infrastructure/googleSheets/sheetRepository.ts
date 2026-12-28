import type { Sheet } from "@/domain/chart/sheet.ts";
import {
  type ISheetRepository,
  SheetNotFoundError,
} from "@/domain/chart/sheetRepository.ts";
import { parseSheetCsv } from "@/infrastructure/csv/parseSheetCsv.ts";

export function createGoogleSheetRepository({
  fetch,
  sheetsUrl,
}: {
  fetch: typeof globalThis.fetch;
  sheetsUrl: string;
}): ISheetRepository {
  return {
    async find(id): Promise<Sheet> {
      const response = await fetch(
        new URL(`/spreadsheets/d/e/${id}/pub?output=csv`, sheetsUrl),
        { signal: AbortSignal.timeout(20_000) },
      );
      const isCsv = response.headers
        .get("content-type")
        ?.startsWith("text/csv");
      if (!response.ok || !isCsv) {
        await response.body?.cancel();
        // 非公開のシートは、エラーかログイン画面のHTMLになる。
        if (response.status < 500 && response.status !== 429)
          throw new SheetNotFoundError();
        throw new Error(`シートを取得できませんでした: ${response.status}`);
      }
      return {
        rows: parseSheetCsv(await response.text()),
        title: parseTitle(response.headers.get("content-disposition")),
      };
    },
  };
}

// ファイル名は「シート全体の名前 - タブの名前.csv」になっている。
export function parseTitle(contentDisposition: string | null): string {
  const encoded = contentDisposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (!encoded) return "";
  try {
    return decodeURIComponent(encoded).match(/^(.*)\s-\s.*\.csv$/)?.[1] ?? "";
  } catch {
    return "";
  }
}
