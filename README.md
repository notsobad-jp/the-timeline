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

`.dev.vars`で設定できるのは秘密値だけです。ほかの設定は[cloudflare.config.ts](cloudflare.config.ts)の値を使います。

検証はまとめて実行できます。

```sh
pnpm run ci
```

## 初回のデプロイ

1. Cloudflareへログインする。D1は作成済みで、IDは[cloudflare.config.ts](cloudflare.config.ts)に設定している。

```sh
pnpm exec cf auth login
```

2. 秘密値のファイルを、このリポジトリの外に作る。`RESEND_API_KEY`の値は、エディターで開いて貼り付ける。

```sh
(umask 077; printf 'BETTER_AUTH_SECRET=%s\nRESEND_API_KEY=\n' "$(openssl rand -hex 32)" > ~/the-timeline-secrets.env)
```

3. ビルド、公開環境のDBの準備、デプロイをまとめて行う。デプロイできたら、秘密値のファイルを削除する。

```sh
pnpm run deploy --secrets-file ~/the-timeline-secrets.env
rm ~/the-timeline-secrets.env
```

4. 表示された`workers.dev`のURLで、年表の作成・表示とメールログインを確認する。

## デプロイの設定

2回目からは`pnpm run deploy`だけを実行します。`cf`のD1の操作は、`--local`を付けないと公開環境を対象にします。

Cloudflare Workers Buildsを使う場合のビルド設定は次のとおりです。ビルド用API tokenには、対象アカウントのWorker・D1編集権限が必要です。

| 項目 | 値 |
| --- | --- |
| Build command | なし（Deploy commandに含む） |
| Deploy command | `pnpm run deploy` |

## Firebaseからの取り込み

利用者と年表を読み取り、D1へ取り込むSQLファイルを作ります。Firebaseへは書き込みません。サービスアカウントのJSONは、このリポジトリの外に置きます。

```sh
pnpm firebase:export ~/firebase-service-account.json
```

件数だけが表示されます。確認用URLのD1へ取り込むには、次を実行します。`tmp/firebase.sql`には個人情報が含まれるため、取り込み後に削除します。

```sh
pnpm firebase:import
```

繰り返し実行できます。ただし、Firebaseで消された年表はD1から消えません。
