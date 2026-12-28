import { expect, test } from "vitest";
import { Chart } from "./chart.ts";

const now = "2026-12-28T00:00:00.000Z";
const create = (row: Record<string, string>) =>
  Chart.create({ rows: [{ title: "出来事", ...row }], title: "年表" }, { now });

test("紀元前と不完全な日付を、描画できる日時に変換する", () => {
  expect(create({ year: "-660", month: "2" }).items[0]?.start).toBe(
    "-000660-02-01T00:00",
  );
  expect(create({ year: "794", time: "09:30" }).items[0]?.start).toBe(
    "0794-01-01T09:30",
  );
});

test("日付として読めない行は表示しない", () => {
  expect(create({ year: "不明" }).items).toEqual([]);
  expect(create({ month: "13", year: "2000" }).items).toEqual([]);
});

test("終了日の有無で表示形式を分け、継続中は現在時刻まで伸ばす", () => {
  expect(create({ year: "2000" }).items[0]).toMatchObject({ type: "point" });
  const ongoing = create({ end_year: "now", year: "2000" }).items[0];
  expect(ongoing).toMatchObject({ display_date: "2000年～", end: now });
  expect(ongoing).not.toHaveProperty("type");
});

test("グループを登場順に色分けし、項目を折りたたみ用の子グループに入れる", () => {
  const chart = Chart.create(
    {
      rows: [
        { group: "政治", title: "a", year: "2000" },
        { group: "文化", title: "b", year: "2001" },
        { group: "政治", title: "c", year: "2002" },
      ],
      title: "",
    },
    { now },
  );
  expect(chart.groups.map(({ className, id }) => [id, className])).toEqual([
    ["政治", "nesting red 政治"],
    ["sub_政治", "nested red"],
    ["文化", "nesting blue 文化"],
    ["sub_文化", "nested blue"],
  ]);
  expect(chart.items.map(({ group }) => group)).toEqual([
    "sub_政治",
    "sub_文化",
    "sub_政治",
  ]);
});
