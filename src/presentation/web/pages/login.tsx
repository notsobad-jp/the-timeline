import { Icon } from "../../components/icon.tsx";
import { ErrorAlert } from "../components/error-alert.tsx";
import { Layout, type LayoutProps } from "../components/layout.tsx";

export function LoginPage({
  email,
  error,
  isSent = false,
  ...layout
}: Pick<LayoutProps, "notice" | "site" | "user"> & {
  email?: string;
  error?: string;
  isSent?: boolean;
}) {
  return (
    <Layout {...layout} noindex path="/login" title="ログイン - THE TIMELINE">
      <div class="grid gap-6">
        <h1 class="text-2xl font-bold">ログイン</h1>
        {isSent ? (
          <div class="alert" role="status">
            <Icon name="mail" />
            <h2>ログイン用のメールを送信しました</h2>
            <section>
              <p>
                {email}
                に届いたメール内のリンクを開いてログインしてください。リンクは15分間有効です。
              </p>
              {layout.user && (
                <p>
                  ゲストとして作った年表を引き継ぐため、このブラウザでリンクを開いてください。
                </p>
              )}
            </section>
          </div>
        ) : (
          <>
            {error && (
              <ErrorAlert message={error} title="ログインできませんでした" />
            )}
            <form action="/login" class="grid gap-4" method="post">
              <div class="grid gap-2">
                <label class="label" for="email">
                  メールアドレス
                </label>
                <input
                  autocomplete="email"
                  class="input"
                  id="email"
                  maxlength={254}
                  name="email"
                  required
                  type="email"
                  value={email}
                />
                <p class="text-sm text-muted-foreground">
                  入力したメールアドレスに、ログイン用のリンクが届きます。初めての方も、そのまま登録できます。
                </p>
              </div>
              <button class="btn sm:justify-self-start" type="submit">
                ログイン用リンクを送信する
              </button>
            </form>
          </>
        )}
      </div>
    </Layout>
  );
}
