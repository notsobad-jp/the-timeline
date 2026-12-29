import { expect, test } from "vitest";
import { SheetNotFoundError } from "@/domain/chart/sheetRepository.ts";
import { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import { createGoogleSheetRepository } from "./sheetRepository.ts";

const id = TimelineId.parse("2PACX-1vExample");
const find = (response: Response) =>
  createGoogleSheetRepository({
    fetch: async () => response,
    sheetsUrl: "https://docs.google.com",
  }).find(id);

test("見出しをそろえ、ファイル名からシートの名前を取り出す", async () => {
  const name = encodeURIComponent("100%わかる - 日本史 - シート1.csv");
  const sheet = await find(
    new Response('Year,End Year,Title\n794,,"平安京\n遷都"\n', {
      headers: {
        "content-disposition": `attachment; filename="x.csv"; filename*=UTF-8''${name}`,
        "content-type": "text/csv",
      },
    }),
  );
  expect(sheet).toEqual({
    rows: [{ end_year: "", title: "平安京\n遷都", year: "794" }],
    title: "100%わかる - 日本史",
  });
});

test("非公開のシートと、一時的な障害を区別する", async () => {
  await expect(
    find(new Response("<html>", { headers: { "content-type": "text/html" } })),
  ).rejects.toThrow(SheetNotFoundError);
  await expect(find(new Response("", { status: 503 }))).rejects.not.toThrow(
    SheetNotFoundError,
  );
});
