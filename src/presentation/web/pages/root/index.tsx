import type { PropsWithChildren } from "hono/jsx";
import { Icon, type IconName } from "../../../components/icon.tsx";
import { Layout, type LayoutProps } from "../../components/layout.tsx";
import { examples, features, plans, questions } from "./content.ts";

const heroTimelineId =
  "2PACX-1vQ_7vm57UBWcGqiiXsftl-ijNfOmBofW_WRqx1SWsXHUXKG3H4S8j55ZHRL9Cr8zmbIjYUgALvKy_wT";

export function RootPage(
  layout: Pick<LayoutProps, "notice" | "site" | "user">,
) {
  const { viewerOrigin } = layout.site;
  return (
    <Layout
      {...layout}
      path="/"
      title="THE TIMELINE | スプレッドシートからきれいな年表を自動作成"
      variant="landing"
    >
      <section class="bg-muted px-4 py-16 text-center">
        <h1 class="text-3xl font-bold text-balance sm:text-5xl">
          年表でないと、伝えられないことがある。
        </h1>
        <p class="mt-6">
          THE
          TIMELINE（ザ・タイムライン）は、Googleスプレッドシートのデータから自動でいい感じに年表を作成してくれるサービスです。
        </p>
        <a class="btn mt-8" data-size="lg" href="/create">
          年表を作る
          <Icon name="chevron-right" />
        </a>
        <p class="mt-2 text-sm text-muted-foreground">
          （ログインなしでも利用できます）
        </p>
        <iframe
          class="mx-auto mt-8 h-128 w-full max-w-5xl border bg-background"
          loading="lazy"
          src={`${viewerOrigin}/${heroTimelineId}`}
          title="年表の表示例"
        />
      </section>
      <div class="mx-auto grid max-w-5xl gap-24 px-4 pt-16">
        <section>
          <h2 class="sr-only">使い方</h2>
          <p class="text-center">
            テンプレートに沿ってデータを登録するだけで、THE
            TIMELINEが自動でデータを読み取り、きれいな年表を作成してくれます。
          </p>
          <ol class="mt-8 grid gap-8 md:grid-cols-2">
            <li class="grid content-start gap-4 text-center">
              <h3 class="font-bold">1. スプレッドシートにデータを登録</h3>
              <img
                alt="スプレッドシートに出来事と日付を入力した画面"
                loading="lazy"
                src="/images/top/howto.png"
              />
            </li>
            <li class="grid content-start gap-4 text-center">
              <h3 class="font-bold">2. データを読み取って年表表示</h3>
              <img
                alt="登録したデータから作られた年表"
                loading="lazy"
                src="/images/top/sample.png"
              />
            </li>
          </ol>
        </section>
        <Section icon="compass" id="examples" title="サンプル">
          <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {examples.map((example) => (
              <article class="card" key={example.id}>
                <img
                  alt=""
                  class="h-40 w-full object-cover"
                  loading="lazy"
                  src={`/images/top/examples/${example.image}`}
                />
                <header>
                  <h3>{example.title}</h3>
                </header>
                <section class="flex-1">
                  <div class="flex flex-wrap gap-2">
                    {example.tags.map((tag) => (
                      <span class="badge" data-variant="secondary" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p class="mt-4 text-sm text-muted-foreground">
                    {example.description}
                  </p>
                </section>
                <footer class="gap-2">
                  <a
                    class="btn"
                    data-size="sm"
                    href={`${viewerOrigin}/v1/${example.id}`}
                    rel="noopener"
                    target="_blank"
                  >
                    <Icon name="align-left" />
                    年表を見る
                  </a>
                  <a
                    class="btn"
                    data-size="sm"
                    data-variant="outline"
                    href={`https://docs.google.com/spreadsheets/d/${example.id}`}
                    rel="noopener"
                    target="_blank"
                  >
                    <Icon name="table" />
                    元データ
                  </a>
                </footer>
              </article>
            ))}
          </div>
          <div class="mt-8 text-center">
            <a class="btn" data-variant="outline" href="/search">
              他の年表も見てみる
              <Icon name="chevron-right" />
            </a>
          </div>
        </Section>
        <Section icon="heart" title="ここがすごい">
          <div class="grid gap-8 md:grid-cols-3">
            {features.map((feature) => (
              <div class="text-center" key={feature.title}>
                <Icon class="mx-auto size-12" name={feature.icon} />
                <h3 class="mt-4 text-lg font-bold">{feature.title}</h3>
                <p class="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </Section>
        <Section icon="coin" title="料金プラン">
          <div class="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
            {plans.map((plan) => (
              <div class="card text-center" key={plan.title}>
                <header>
                  <h3>{plan.title}</h3>
                  <p>{plan.summary}</p>
                </header>
                <section class="flex-1">
                  <p class="text-3xl">{plan.price}</p>
                  <ul class="mt-4">
                    {plan.description.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </section>
                <footer>
                  <a
                    class="btn w-full"
                    data-variant={plan.title === "Free" ? "primary" : "outline"}
                    href={plan.link.href}
                  >
                    {plan.link.label}
                  </a>
                </footer>
              </div>
            ))}
          </div>
        </Section>
        <Section icon="messages" title="よくある質問">
          <dl class="mx-auto grid max-w-3xl gap-8">
            {questions.map(({ answer, question }) => (
              <div key={question}>
                <dt class="font-bold">{question}</dt>
                {answer.map((paragraph) => (
                  <dd
                    class="mt-2 text-sm text-muted-foreground"
                    key={paragraph}
                  >
                    {paragraph}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </Section>
        <Section icon="mail" title="お問い合わせ">
          <p class="text-center">
            ご意見・ご要望などあれば、info[at]notsobad.jp
            までお気軽にご連絡ください。
          </p>
        </Section>
      </div>
    </Layout>
  );
}

function Section({
  children,
  icon,
  id,
  title,
}: PropsWithChildren<{ icon: IconName; id?: string; title: string }>) {
  return (
    <section id={id}>
      <h2 class="mb-8 flex items-center justify-center gap-2 text-xl font-bold">
        <Icon class="size-6" name={icon} />
        {title}
      </h2>
      {children}
    </section>
  );
}
