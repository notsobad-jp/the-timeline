import tippy, { type Instance } from "tippy.js";
import {
  type DataGroup,
  type DataItem,
  DataSet,
  Timeline,
  type TimelineOptions,
} from "vis-timeline/standalone";
import type { Chart } from "@/domain/chart/chart.ts";

type Range = { end: Date; start: Date };

export function createTimeline(container: HTMLElement) {
  let timeline: Timeline | undefined;
  let tooltips: Instance[] = [];

  function show(chart: Pick<Chart, "groups" | "items">) {
    for (const tooltip of tooltips) tooltip.destroy();
    tooltips = [];
    timeline?.destroy();
    const query = new URL(location.href).searchParams;
    const start = parseQueryDate(query.get("start"));
    const end = parseQueryDate(query.get("end"));
    const options: TimelineOptions = {
      dataAttributes: ["tippy-content", "type"],
      minHeight: 300,
      onInitialDrawComplete: () => {
        tooltips = tippy("[data-tippy-content]", {
          allowHTML: true,
          interactive: true,
        });
      },
      order: (a: { index: number }, b: { index: number }) => b.index - a.index,
      orientation: { axis: "both" },
      showTooltips: false,
      zoomable: false,
      ...(start ? { start } : {}),
      ...(end ? { end } : {}),
    };
    // 折りたたみの状態を反映できるよう、配列ではなくDataSetで渡す。
    const created = new Timeline(
      container,
      new DataSet(chart.items as unknown as DataItem[]),
      new DataSet(chart.groups as unknown as DataGroup[]),
      options,
    );
    timeline = created;
    let isInitialRange = true;
    created.on("rangechanged", (range: Range) => {
      // 初回の描画では、URLに表示範囲を付けない。
      if (isInitialRange) {
        isInitialRange = false;
        return;
      }
      const url = new URL(location.href);
      url.searchParams.set("start", formatQueryDate(range.start));
      url.searchParams.set("end", formatQueryDate(range.end));
      history.replaceState(null, "", url);
    });
  }

  function move(ratio: number) {
    const range = timeline!.getWindow();
    const distance = (range.end.valueOf() - range.start.valueOf()) * ratio;
    timeline!.setWindow(
      range.start.valueOf() + distance,
      range.end.valueOf() + distance,
    );
  }

  function control(action: string) {
    if (!timeline) return;
    if (action === "zoom-in") timeline.zoomIn(0.7);
    if (action === "zoom-out") timeline.zoomOut(0.7);
    if (action === "previous") move(-0.3);
    if (action === "next") move(0.3);
    if (action === "fit") timeline.fit();
  }

  return { control, show };
}

function formatQueryDate(date: Date): string {
  return date.toISOString().replace(/\D/g, "").slice(0, 14);
}

function parseQueryDate(value: string | null): Date | undefined {
  if (!value) return undefined;
  const date = new Date(
    value.replace(
      /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/,
      "$1-$2-$3T$4:$5:$6",
    ),
  );
  return Number.isNaN(date.valueOf()) ? undefined : date;
}
