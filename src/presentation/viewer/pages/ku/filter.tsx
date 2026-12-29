import { Icon } from "../../../components/icon.tsx";
import { criteria } from "./criteria.ts";

export function Filter() {
  return (
    <form
      class="fixed top-11 bottom-0 left-0 z-20 flex w-64 flex-col border-r bg-muted transition-transform data-closed:-translate-x-52"
      id="filter"
    >
      <div class="flex items-start justify-between gap-2 border-b p-4">
        <div aria-live="polite">
          <p>
            <span class="text-2xl" data-count>
              0
            </span>
            件 選択中
          </p>
          <p class="mt-1 text-sm text-destructive" data-too-many hidden>
            選択件数が多いため、表示に時間がかかることがあります。
          </p>
        </div>
        <button
          aria-controls="criteria"
          aria-expanded="true"
          aria-label="絞り込み欄を開閉する"
          class="btn group shrink-0"
          data-size="icon-sm"
          data-toggle-filter
          data-variant="ghost"
          type="button"
        >
          <Icon
            class="size-5 group-aria-[expanded=false]:rotate-180"
            name="chevron-left"
          />
        </button>
      </div>
      <div class="flex-1 overflow-y-auto p-4 pb-32" id="criteria">
        {criteria.map(({ initial, label, name, options }) => (
          <fieldset class="mb-6" key={name}>
            <legend class="mb-2 font-bold">{label}</legend>
            {options.map((option) => (
              <label
                class="flex cursor-pointer items-center gap-2 py-0.5"
                key={option}
              >
                <input
                  checked={(initial as readonly string[]).includes(option)}
                  class="input"
                  name={name}
                  type="checkbox"
                  value={option}
                />
                {option}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </form>
  );
}
