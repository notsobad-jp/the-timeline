import type { Chart } from "@/domain/chart/chart.ts";
import { createTimeline } from "./timeline.ts";
import { watchFilter } from "./filter.ts";

const chart: Pick<Chart, "groups" | "items"> = JSON.parse(
  document.querySelector("#chart")!.textContent!,
);
const timeline = createTimeline(
  document.querySelector<HTMLElement>("#timeline")!,
);

const filter = document.querySelector<HTMLFormElement>("#filter");
if (filter) watchFilter(filter, chart, timeline.show);
else if (chart.items.length > 0) timeline.show(chart);

for (const button of document.querySelectorAll<HTMLElement>("[data-control]"))
  button.addEventListener("click", () =>
    timeline.control(button.dataset.control!),
  );

const share = document.querySelector<HTMLDialogElement>("#share")!;
document
  .querySelector("[data-open-share]")!
  .addEventListener("click", () => share.showModal());
share.addEventListener("click", (event) => {
  // 枠の外側を押したときは、dialog自身がtargetになる。
  if (event.target === share) share.close();
});
for (const field of share.querySelectorAll<
  HTMLInputElement | HTMLTextAreaElement
>("input, textarea"))
  field.addEventListener("focus", () => field.select());

if (document.querySelector(".adsbygoogle")) {
  const ads = window as unknown as { adsbygoogle?: object[] };
  ads.adsbygoogle ??= [];
  ads.adsbygoogle.push({});
}
