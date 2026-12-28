import { Icon } from "../../components/icon.tsx";
import { ErrorAlert } from "../components/error-alert.tsx";
import { Layout, type LayoutProps } from "../components/layout.tsx";

export function CreatePage({
  error,
  sheetUrl,
  ...layout
}: Pick<LayoutProps, "site" | "user"> & {
  error?: string;
  sheetUrl?: string;
}) {
  return (
    <Layout {...layout} path="/create" title="年表を作る - THE TIMELINE">
      <h1 class="mb-6 text-2xl font-bold">年表を作る</h1>
      <div class="grid gap-6">
        {error && (
          <ErrorAlert message={error} title="年表を作成できませんでした" />
        )}
        <form action="/create" class="grid gap-2" method="post">
          <label class="label" for="sheet-url">
            スプレッドシートの公開URL
          </label>
          <div class="flex flex-col gap-2 sm:flex-row">
            <input
              class="input"
              id="sheet-url"
              maxlength={500}
              name="sheetUrl"
              placeholder="https://docs.google.com/spreadsheets/d/e/…/pubhtml"
              required
              type="url"
              value={sheetUrl}
            />
            <button class="btn" type="submit">
              作成する
            </button>
          </div>
        </form>
        <div class="alert">
          <Icon name="info-circle" />
          <h2>「ウェブに公開」で発行されたURLを入力してください</h2>
          <section>旧バージョンで使っていた共有用URLは登録できません。</section>
        </div>
      </div>
      <h2 class="mt-16 mb-6 text-xl font-bold">作成手順</h2>
      <ol class="grid list-decimal gap-8 pl-6">
        <li>
          <h3 class="font-bold">テンプレートからシートをコピーする</h3>
          <p class="mt-2">
            公式テンプレートをコピーして、自分用のシートを作成します。
          </p>
          <a
            class="btn mt-4"
            data-variant="outline"
            href="https://docs.google.com/spreadsheets/d/1ZzL0aWBK7F9TtKOuapX5PceJ2CUT_x2MCh7xmJ_C_nI/copy"
            rel="noopener"
            target="_blank"
          >
            公式テンプレートを開く
            <Icon name="external-link" />
          </a>
        </li>
        <li>
          <h3 class="font-bold">シートにデータを登録する</h3>
          <p class="mt-2">
            作成したシートで、テンプレートの形式に沿ってデータを登録します。登録方法のオプションについては、
            <a class="btn inline p-0" data-variant="link" href="/#examples">
              サンプル
            </a>
            の元データを参考にしてください。
          </p>
        </li>
        <li>
          <h3 class="font-bold">シートをウェブに公開する</h3>
          <div class="mt-2 grid gap-6 sm:grid-cols-2">
            <img
              alt="スプレッドシートの「ウェブに公開」画面"
              loading="lazy"
              src="/images/create/3.png"
            />
            <div class="grid content-start gap-4">
              <p>
                登録が完了したら、メニューの「ファイル」→「ウェブに公開」を選択してシートを公開します。
              </p>
              <p>
                公開後に発行されるURLをコピーし、この画面上部のフォームに入力してください。
              </p>
            </div>
          </div>
        </li>
      </ol>
    </Layout>
  );
}
