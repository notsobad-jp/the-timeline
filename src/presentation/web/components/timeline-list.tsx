import type { Timeline } from "@/domain/timeline/timeline.ts";
import { Icon } from "../../components/icon.tsx";
import type { Site } from "../../shared/site.ts";

export function TimelineList({
  hasNext,
  isEditable = false,
  page,
  path,
  site,
  timelines,
}: {
  hasNext: boolean;
  isEditable?: boolean;
  page: number;
  path: string;
  site: Site;
  timelines: readonly Timeline[];
}) {
  return (
    <div class="grid gap-6">
      <ul class="divide-y border-y">
        {timelines.map((timeline) => (
          <li class="flex items-center gap-2" key={timeline.id}>
            <a
              class="min-w-0 flex-1 px-2 py-3 hover:bg-muted"
              href={`${site.viewerOrigin}${timeline.version === "v1" ? "/v1" : ""}/${timeline.id}`}
              rel="noopener"
              target="_blank"
            >
              <span class="wrap-anywhere">
                {timeline.title || "（タイトルなし）"}
              </span>
              {isEditable && timeline.version === "v1" && (
                <span class="badge ml-2" data-variant="outline">
                  旧バージョン
                </span>
              )}
              <span class="block text-sm text-muted-foreground">
                {timeline.createdAt.slice(0, 10)}
              </span>
            </a>
            {isEditable && <Actions timeline={timeline} />}
          </li>
        ))}
      </ul>
      <nav aria-label="ページ送り" class="flex justify-between">
        {page > 1 ? (
          <a
            class="btn"
            data-variant="outline"
            href={page === 2 ? path : `${path}?page=${page - 1}`}
          >
            <Icon name="chevron-left" />
            前へ
          </a>
        ) : (
          <span />
        )}
        {hasNext && (
          <a
            class="btn"
            data-variant="outline"
            href={`${path}?page=${page + 1}`}
          >
            次へ
            <Icon name="chevron-right" />
          </a>
        )}
      </nav>
    </div>
  );
}

function Actions({ timeline }: { timeline: Timeline }) {
  return (
    <div class="flex">
      {timeline.version === "v2" && (
        <form action={`/timelines/${timeline.id}/title`} method="post">
          <button
            aria-label={`「${timeline.title}」のタイトルを更新する`}
            class="btn"
            data-size="icon"
            data-variant="ghost"
            title="タイトルを更新する"
            type="submit"
          >
            <Icon name="refresh" />
          </button>
        </form>
      )}
      <form
        action={`/timelines/${timeline.id}/delete`}
        data-confirm="年表を削除します。よろしいですか？"
        method="post"
      >
        <button
          aria-label={`「${timeline.title}」を削除する`}
          class="btn"
          data-size="icon"
          data-variant="ghost"
          title="年表を削除する"
          type="submit"
        >
          <Icon name="trash" />
        </button>
      </form>
    </div>
  );
}
