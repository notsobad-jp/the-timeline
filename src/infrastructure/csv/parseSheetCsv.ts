import Papa from "papaparse";
import type { Sheet } from "@/domain/chart/sheet.ts";

export function parseSheetCsv(csv: string): Sheet["rows"] {
  const [header = [], ...lines] = Papa.parse<string[]>(csv, {
    skipEmptyLines: true,
  }).data;
  const columns = header.map((name) =>
    name.trim().toLowerCase().replaceAll(" ", "_"),
  );
  return lines.map((line) =>
    Object.fromEntries(
      columns.flatMap((column, index) => {
        const value = line[index];
        return column && value !== undefined ? [[column, value.trim()]] : [];
      }),
    ),
  );
}
