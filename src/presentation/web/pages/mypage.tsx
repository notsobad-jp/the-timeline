import { Icon } from "../../components/icon.tsx";
import { ErrorAlert } from "../components/error-alert.tsx";
import { Layout, type LayoutProps } from "../components/layout.tsx";
import { TimelineList } from "../components/timeline-list.tsx";
import type { SignedInUser } from "../shared/authenticator.ts";

export function MyPage({
  error,
  list,
  user,
  ...layout
}: Pick<LayoutProps, "notice" | "site"> & {
  error?: string;
  list: Pick<
    Parameters<typeof TimelineList>[0],
    "hasNext" | "page" | "timelines"
  >;
  user: SignedInUser;
}) {
  return (
    <Layout
      {...layout}
      noindex
      path="/mypage"
      title="マイページ - THE TIMELINE"
      user={user}
    >
      <div class="grid gap-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 class="text-2xl font-bold">マイページ</h1>
            <p class="text-sm text-muted-foreground">
              {user.email ?? "ゲストユーザー"}
            </p>
          </div>
          {user.email && (
            <form action="/logout" method="post">
              <button class="btn" data-variant="outline" type="submit">
                <Icon name="logout" />
                <span>
                  ログアウト<span class="hidden sm:inline">する</span>
                </span>
              </button>
            </form>
          )}
        </div>
        {error && (
          <ErrorAlert message={error} title="操作を完了できませんでした" />
        )}
        {!user.email && (
          <div class="alert">
            <Icon name="info-circle" />
            <h2>ゲストとして利用しています</h2>
            <section>
              <p>
                年表を管理できるのは、このブラウザだけです。
                <a class="btn inline p-0" data-variant="link" href="/login">
                  メールアドレスでログインする
                </a>
                と、作った年表を引き継いで、ほかの端末からも管理できます。
              </p>
            </section>
          </div>
        )}
        {list.timelines.some(({ version }) => version === "v1") && (
          <div class="alert">
            <Icon name="info-circle" />
            <h2>旧バージョンの年表は更新されません</h2>
            <section>
              更新が必要な場合は、お手数ですがURLを登録し直してください。
            </section>
          </div>
        )}
        {list.timelines.length > 0 ? (
          <TimelineList
            {...list}
            isEditable
            path="/mypage"
            site={layout.site}
          />
        ) : (
          <div class="grid justify-items-start gap-4">
            <p>まだ作成済みの年表がありません。</p>
            <a class="btn" href="/create">
              <Icon name="plus" />
              年表を作る
            </a>
          </div>
        )}
      </div>
    </Layout>
  );
}
