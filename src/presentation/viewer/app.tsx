import { type Context, Hono } from "hono";
import { getChart } from "@/application/chart/chart.ts";
import type { Chart } from "@/domain/chart/chart.ts";
import {
  type ISheetRepository,
  SheetNotFoundError,
} from "@/domain/chart/sheetRepository.ts";
import { TimelineId } from "@/domain/timeline/timelineId/timelineId.ts";
import type { Site } from "../shared/site.ts";
import { ViewerPage } from "./components/viewer-page.tsx";
import { Filter } from "./pages/ku/filter.tsx";

const kuId = TimelineId.parse(
  "2PACX-1vRARwi177UycmBpwbR1TsKNHh9PSkgmI012uAg-NsV-QmcE5rUKXHQoR8HN1P8RoabgDZsGKeEHRpu0",
);
// 専用年表のシートには運営用の列があるため、表示に使う列だけを公開する。
const kuColumns = new Set([
  "group",
  "year",
  "month",
  "day",
  "time",
  "end_year",
  "end_month",
  "end_day",
  "end_time",
  "display_date",
  "url",
  "image_url",
  "image_credit",
  "type",
  "color",
  "category",
  "title",
  "index",
  "content",
  "start",
  "tippy-content",
]);

export function createViewer(dependencies: {
  archivedSheetRepository: ISheetRepository;
  sheetRepository: ISheetRepository;
  site: Site;
}) {
  const { archivedSheetRepository, sheetRepository, site } = dependencies;
  const app = new Hono();

  async function show(
    c: Context,
    input: {
      filter?: Parameters<typeof ViewerPage>[0]["filter"];
      id: TimelineId;
      repository: ISheetRepository;
      select?: (chart: Chart) => Chart;
      sourceUrl: string;
    },
  ) {
    let chart: Chart | undefined;
    try {
      chart = await getChart(
        { sheetRepository: input.repository },
        { id: input.id, now: new Date().toISOString() },
      );
    } catch (error) {
      const isNotFound = error instanceof SheetNotFoundError;
      if (!isNotFound) console.error("sheet_fetch_failed", { id: input.id });
      c.status(isNotFound ? 404 : 502);
    }
    c.header("Cache-Control", "no-cache");
    return c.html(
      <ViewerPage
        chart={chart && (input.select?.(chart) ?? chart)}
        filter={input.filter}
        path={c.req.path}
        site={site}
        sourceUrl={input.sourceUrl}
      />,
    );
  }

  app.get("/", (c) => c.redirect(site.webOrigin));
  app.get("/projects/ku", (c) =>
    show(c, {
      filter: <Filter />,
      id: kuId,
      repository: sheetRepository,
      select: (chart) => ({
        ...chart,
        items: chart.items.map(
          (item) =>
            Object.fromEntries(
              Object.entries(item).filter(([key]) => kuColumns.has(key)),
            ) as typeof item,
        ),
      }),
      sourceUrl: publishedUrl(kuId),
    }),
  );
  app.get("/v1/:id", (c) => {
    const id = TimelineId.safeParse(c.req.param("id"));
    if (!id.success) return c.notFound();
    return show(c, {
      id: id.data,
      repository: archivedSheetRepository,
      sourceUrl: `https://docs.google.com/spreadsheets/d/${id.data}/edit?usp=sharing`,
    });
  });
  app.get("/:id", (c) => {
    const id = TimelineId.safeParse(c.req.param("id"));
    if (!id.success) return c.notFound();
    return show(c, {
      id: id.data,
      repository: sheetRepository,
      sourceUrl: publishedUrl(id.data),
    });
  });
  app.notFound((c) =>
    c.html(<ViewerPage path={c.req.path} site={site} />, 404),
  );
  return app;
}

function publishedUrl(id: TimelineId): string {
  return `https://docs.google.com/spreadsheets/d/e/${id}/pubhtml`;
}
