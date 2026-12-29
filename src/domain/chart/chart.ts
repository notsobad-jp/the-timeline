import type { Sheet } from "./sheet.ts";

type SheetRow = Readonly<Record<string, string | undefined>>;
export type ChartItem = Readonly<
  Record<string, string | number | undefined> & {
    group: string;
    index: number;
    start: string;
  }
>;
export type ChartGroup = Readonly<{
  className: string;
  content: string;
  id: string;
  nestedGroups?: readonly string[];
}>;
export type Chart = Readonly<{
  groups: readonly ChartGroup[];
  items: readonly ChartItem[];
  title: string;
}>;

const colors = [
  "red",
  "blue",
  "green",
  "orange",
  "yellow",
  "olive",
  "teal",
  "violet",
  "purple",
  "pink",
  "brown",
  "grey",
  "black",
] as const;
// 空のグループ名では折りたたみできないため、空白文字の名前を付ける。
const unnamedGroup = "　　　";

function create(sheet: Sheet, { now }: { now: string }): Chart {
  const groupNames = new Set<string>();
  const items: ChartItem[] = [];
  sheet.rows.forEach((row, index) => {
    const group = row.group || unnamedGroup;
    if (row.year) groupNames.add(group);
    const start = row.year
      ? toDateTime(row.year, row.month, row.day, row.time)
      : undefined;
    if (!start) return;
    const end = !row.end_year
      ? undefined
      : row.end_year === "now"
        ? now
        : toDateTime(row.end_year, row.end_month, row.end_day, row.end_time);
    const displayDate = row.display_date || toDisplayDate(row);
    items.push({
      ...row,
      content: `${row.title}&nbsp;<small>(${displayDate})</small>`,
      display_date: displayDate,
      group: `sub_${group}`,
      index,
      start,
      "tippy-content": toTooltip(row, displayDate),
      ...(end ? { end } : {}),
      // 終了日がない項目は、既定のboxではなくpointで表示する。
      ...(!row.type && !end ? { type: "point" } : {}),
      ...(row.color ? { className: row.color } : {}),
    });
  });
  const groups = [...groupNames].flatMap((name, index): ChartGroup[] => {
    const color = colors[index % colors.length];
    return [
      {
        className: `nesting ${color} ${name}`,
        content: name,
        id: name,
        nestedGroups: [`sub_${name}`],
      },
      { className: `nested ${color}`, content: "", id: `sub_${name}` },
    ];
  });
  return { groups, items, title: sheet.title };
}

// 時差を持たない文字列のまま渡し、閲覧者のブラウザで同じ日時として表示する。
function toDateTime(
  year: string,
  month?: string,
  day?: string,
  time?: string,
): string | undefined {
  // 紀元前は、ISO 8601の拡張表記に合わせてマイナスと6桁で表す。
  const yyyy =
    Number(year) >= 0
      ? year.padStart(4, "0")
      : `-${String(Math.abs(Number(year))).padStart(6, "0")}`;
  const mm = month ? `00${month}`.slice(-2) : "01";
  const dd = day ? `00${day}`.slice(-2) : "01";
  const matched = time?.match(/(\d{2}):(\d{2})/);
  if (time && !matched) return undefined;
  const value = `${yyyy}-${mm}-${dd}T${matched?.[1] ?? "00"}:${matched?.[2] ?? "00"}`;
  return Number.isNaN(Date.parse(value)) ? undefined : value;
}

function toDisplayDate(row: SheetRow): string {
  const start = `${row.year}年${row.month ? `${row.month}月` : ""}${row.day ? `${row.day}日` : ""}`;
  if (!row.end_year) return start;
  if (row.end_year === "now") return `${start}～`;
  return `${start}～${row.end_year}年${row.end_month ? `${row.end_month}月` : ""}${row.end_day ? `${row.end_day}日` : ""}`;
}

// 利用者がシートに書いたHTMLを、装飾やリンクとしてそのまま表示する。
function toTooltip(row: SheetRow, displayDate: string): string {
  return [
    `<div>${row.title}</div>`,
    `<div><small>${displayDate}</small></div>`,
    row.image_url
      ? `<div><img src="${row.image_url}" alt="${row.title}" /></div>`
      : "",
    row.detail ? `<hr><div>${row.detail}</div>` : "",
    row.url
      ? `<hr><div><a href="${row.url}" target="_blank">${row.url}</a></div>`
      : "",
  ].join("");
}

export const Chart = { create };
