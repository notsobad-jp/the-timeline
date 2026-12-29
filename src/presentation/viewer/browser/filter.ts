import type { Chart } from "@/domain/chart/chart.ts";
import { filterChart, type Selection } from "../pages/ku/criteria.ts";

export function watchFilter(
  form: HTMLFormElement,
  chart: Pick<Chart, "groups" | "items">,
  show: (chart: Pick<Chart, "groups" | "items">) => void,
) {
  const update = () => {
    const data = new FormData(form);
    const selected = (name: string) => data.getAll(name).map(String);
    const selection: Selection = {
      actor: selected("actor"),
      category: selected("category"),
      country: selected("country"),
      source: selected("source"),
      year: selected("year"),
    };
    const filtered = filterChart(chart, selection);
    form.querySelector("[data-count]")!.textContent = String(
      filtered.items.length,
    );
    form.querySelector<HTMLElement>("[data-too-many]")!.hidden =
      filtered.items.length <= 300;
    show(filtered);
  };
  form.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    if (!new FormData(form).has(input.name)) {
      input.checked = true;
      alert(
        "カテゴリ内のチェックをすべて外すことはできません。最低1つは項目を選択してください。",
      );
      return;
    }
    update();
  });
  const toggle = form.querySelector<HTMLElement>("[data-toggle-filter]")!;
  toggle.addEventListener("click", () => {
    const isClosed = form.toggleAttribute("data-closed");
    toggle.setAttribute("aria-expanded", String(!isClosed));
    form.querySelector<HTMLElement>("#criteria")!.inert = isClosed;
  });
  update();
}
