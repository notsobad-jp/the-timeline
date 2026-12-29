import { raw } from "hono/html";
import type { Child } from "hono/jsx";
import type { Chart } from "@/domain/chart/chart.ts";
import { Document } from "../../components/document.tsx";
import { Icon, type IconName } from "../../components/icon.tsx";
import type { Site } from "../../shared/site.ts";

const controls: readonly {
  action: string;
  icon: IconName;
  label: string;
}[] = [
  { action: "zoom-in", icon: "zoom-in", label: "拡大する" },
  { action: "zoom-out", icon: "zoom-out", label: "縮小する" },
  { action: "previous", icon: "chevron-left", label: "前へ移動する" },
  { action: "next", icon: "chevron-right", label: "次へ移動する" },
  { action: "fit", icon: "refresh", label: "全体を表示する" },
];

export function ViewerPage({
  chart,
  filter,
  path,
  site,
  sourceUrl,
}: {
  // シートを読み取れなかったときは渡さない。
  chart?: Chart;
  filter?: Child;
  path: string;
  site: Site;
  // 年表のURLではないときは渡さない。
  sourceUrl?: string;
}) {
  const url = `${site.viewerOrigin}${path}`;
  const title = chart?.title ?? "";
  const description = `${title} | 年表作成サービス「THE TIMELINE」`;
  return (
    <Document
      bodyClass={`bg-background pb-24 font-sans text-sm text-foreground ${filter ? "has-filter" : ""}`}
      metadata={{
        canonicalUrl: url,
        description,
        keywords: `${title},年表,時系列,出来事,歴史,まとめ,THE TIMELINE`,
        noindex: !chart,
        socialTitle: description,
        title: `${title} - 年表作成サービス「THE TIMELINE」`,
      }}
      screen="viewer"
      site={site}
    >
      <header class="fixed inset-x-0 top-0 z-50 flex h-11 items-center gap-4 bg-black px-4 text-white">
        <a
          aria-label="THE TIMELINEのトップページを開く"
          href={site.webOrigin}
          rel="noopener"
          target="_blank"
        >
          <Icon class="size-5" name="align-left" />
        </a>
        <h1 class="flex-1 truncate">{title}</h1>
        {sourceUrl && (
          <a
            class="flex items-center gap-2 hover:opacity-75"
            href={sourceUrl}
            rel="noopener"
            target="_blank"
          >
            <Icon name="table" />
            <span class="max-md:sr-only">Sheet</span>
          </a>
        )}
        <button
          class="flex cursor-pointer items-center gap-2 hover:opacity-75"
          data-open-share
          type="button"
        >
          <Icon name="share" />
          <span class="max-md:sr-only">Share</span>
        </button>
      </header>
      {filter}
      <main class="pt-11">
        {(!chart || chart.items.length === 0) && (
          <div class="p-2">
            <div class="alert" data-variant="destructive" role="alert">
              <Icon name="alert-circle" />
              <h2>データの読み取りに失敗しました</h2>
              <section>
                シートがWebに公開されていることをご確認ください。
              </section>
            </div>
          </div>
        )}
        <div id="timeline" />
      </main>
      <div class="fixed top-32 right-6 z-10 flex flex-col divide-y divide-neutral-800 rounded-md bg-black text-white">
        {controls.map(({ action, icon, label }) => (
          <button
            aria-label={label}
            class="cursor-pointer p-2"
            data-control={action}
            key={action}
            title={label}
            type="button"
          >
            <Icon class="size-6" name={icon} />
          </button>
        ))}
      </div>
      <footer class="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center border-t bg-muted md:flex-row">
        <div class="flex-1">
          {site.showsAds && !filter && (
            <ins
              class="adsbygoogle inline-block h-12 w-full max-w-md md:w-md"
              data-ad-client="ca-pub-7840479109197513"
              data-ad-slot="1043481215"
            />
          )}
        </div>
        <p class="p-2">
          Published by{" "}
          <a
            class="btn inline p-0"
            data-variant="link"
            href={site.webOrigin}
            rel="noopener"
            target="_blank"
          >
            THE TIMELINE
          </a>{" "}
          - 5分ごとに自動更新
        </p>
      </footer>
      <ShareDialog title={title} url={url} />
      <script id="chart" type="application/json">
        {raw(serialize(chart ?? { groups: [], items: [] }))}
      </script>
    </Document>
  );
}

// シートの内容でscript要素を閉じられないようにする。
function serialize(value: object): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function ShareDialog({ title, url }: { title: string; url: string }) {
  const text = `${title} - 年表作成サービス「THE TIMELINE」`;
  const twitter = `https://twitter.com/intent/tweet?${new URLSearchParams({ hashtags: "the_timeline", text, url })}`;
  const facebook = `https://www.facebook.com/sharer/sharer.php?${new URLSearchParams({ u: url })}`;
  return (
    <dialog aria-labelledby="share-title" class="dialog" id="share">
      <div class="overflow-y-auto">
        <header>
          <h2 id="share-title">年表を共有する</h2>
        </header>
        <section class="grid gap-6">
          <div class="grid gap-2">
            <label class="label" for="share-url">
              共有URL
            </label>
            <input class="input" id="share-url" readonly value={url} />
          </div>
          <div class="grid gap-2 md:grid-cols-2">
            <a
              class="btn"
              data-variant="outline"
              href={twitter}
              rel="noopener"
              target="_blank"
            >
              <Icon name="brand-twitter" />
              ツイートする
            </a>
            <a
              class="btn"
              data-variant="outline"
              href={facebook}
              rel="noopener"
              target="_blank"
            >
              <Icon name="brand-facebook" />
              シェアする
            </a>
          </div>
          <div class="grid gap-2">
            <label class="label" for="share-embed">
              埋め込み用コード
            </label>
            <textarea class="textarea" id="share-embed" readonly rows={3}>
              {`<iframe width="100%" height="500px" seamless frameborder='0' src="${url}"></iframe>`}
            </textarea>
          </div>
        </section>
        <form method="dialog">
          <button aria-label="閉じる" type="submit">
            <Icon name="x" />
          </button>
        </form>
      </div>
    </dialog>
  );
}
