import { expect, test } from "vitest";
import { Chart } from "@/domain/chart/chart.ts";
import { filterChart } from "./criteria.ts";

test("すべての条件に合う項目と、選んだ分類のグループだけを残す", () => {
  const row = (title: string, category: string, group: string) => ({
    category,
    group,
    title,
    year: "2020",
  });
  const chart = Chart.create(
    {
      rows: [
        row("a", "研究機関,医療,ファクト,2020年上半期,日本", "医療(ファクト)"),
        row("b", "企業,医療,ファクト,2020年上半期,日本", "医療(ファクト)"),
        row("c", "企業,医療,ファクト,2020年上半期,中国", "医療(ファクト)"),
        row("d", "企業,教育,ファクト,2020年上半期,日本", "教育(ファクト)"),
      ],
      title: "",
    },
    { now: "" },
  );
  const filtered = filterChart(chart, {
    actor: ["企業", "学会"],
    category: ["医療"],
    country: ["日本"],
    source: ["ファクト"],
    year: ["2020年上半期"],
  });
  expect(filtered.items.map(({ title }) => title)).toEqual(["b"]);
  expect(filtered.groups.map(({ id }) => id)).toEqual([
    "医療(ファクト)",
    "sub_医療(ファクト)",
  ]);
});
