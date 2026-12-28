# THE TIMELINE

Googleスプレッドシートのデータから年表を作るサービスです。

- 管理画面（登録・一覧・ログイン）: https://the-timeline.jp
- 年表: https://app.the-timeline.jp

HonoとCloudflare Workersへ移行中です。現在の公開環境は、`web/`と`app/`にあるNext.jsアプリです（[暫定方針](docs/interim.md)）。

## セットアップ

Node.jsは[指定バージョン](.node-version)、pnpmは[package.json](package.json)に従います。

```sh
pnpm install --frozen-lockfile
pnpm d1:migrate --local
cp .dev.vars.example .dev.vars
```

`.dev.vars`の`BETTER_AUTH_SECRET`を設定し、開発サーバーを起動します。http://localhost:8787 で、管理画面と年表の両方を確認できます。

```sh
pnpm dev
```

検証はまとめて実行できます。

```sh
pnpm run ci
```

## 初回のデプロイ

1. D1を作り、表示された`database_id`を[wrangler.jsonc](wrangler.jsonc)に設定する。

```sh
pnpm exec wrangler login
pnpm exec wrangler d1 create the-timeline
```

2. 秘密値を登録する。Workerを新しく作るか聞かれたら、作成を選ぶ。秘密値はコマンドの入力欄にだけ貼り付ける。

```sh
openssl rand -base64 32 # BETTER_AUTH_SECRETに使う値を作る
pnpm exec wrangler secret put BETTER_AUTH_SECRET
pnpm exec wrangler secret put RESEND_API_KEY
```

3. DBの準備とデプロイを行う。

```sh
pnpm run deploy
```

4. 表示された`workers.dev`のURLで、年表の作成・表示とメールログインを確認する。

## デプロイの設定

Cloudflare Workers Buildsを使う場合のビルド設定は次のとおりです。ビルド用API tokenには、対象アカウントのWorker・D1編集権限が必要です。

| 項目 | 値 |
| --- | --- |
| Build command | `pnpm run build` |
| Deploy command | `pnpm run deploy` |

## Firebaseからの取り込み

利用者と年表を読み取り、D1へ取り込むSQLファイルを作ります。Firebaseへは書き込みません。サービスアカウントのJSONは、このリポジトリの外に置きます。

```sh
pnpm firebase:export ~/firebase-service-account.json
```

件数だけが表示されます。確認用URLのD1へ取り込むには、次を実行します。`tmp/firebase.sql`には個人情報が含まれるため、取り込み後に削除します。

```sh
pnpm exec wrangler d1 execute DB --remote --file tmp/firebase.sql
```

繰り返し実行できます。ただし、Firebaseで消された年表はD1から消えません。
