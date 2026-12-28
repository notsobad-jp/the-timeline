import { Icon } from "../../components/icon.tsx";
import { Layout, type LayoutProps } from "../components/layout.tsx";
import { TimelineList } from "../components/timeline-list.tsx";

export function SearchPage({
  list,
  ...layout
}: Pick<LayoutProps, "site" | "user"> & {
  list: Pick<
    Parameters<typeof TimelineList>[0],
    "hasNext" | "page" | "timelines"
  >;
}) {
  return (
    <Layout
      {...layout}
      description="作成年表一覧 - THE TIMELINE"
      path="/search"
      title="みんなの年表 - THE TIMELINE"
    >
      <div class="mb-6 flex items-center justify-between gap-4">
        <h1 class="text-2xl font-bold">みんなの年表</h1>
        <a class="btn" href="/create">
          <Icon name="plus" />
          <span class="sm:hidden">作る</span>
          <span class="hidden sm:inline">年表を作る</span>
        </a>
      </div>
      <TimelineList {...list} path="/search" site={layout.site} />
    </Layout>
  );
}
