# 作業に応じた参照先

- 共通規約とこのリポジトリのdocsを、作業に応じて下の表から読む。同じ名前の文書は、このリポジトリ側に共通規約との差分を記載している。
- 設計・提供仕様を変更するときは、関連するdocsも[ドキュメントの書き方](https://github.com/notsobad-jp/.github/blob/main/docs/documentation.md)に従って更新する。

| 作業 | 参照先 |
| --- | --- |
| 処理の実装全般 | [共通設計](https://github.com/notsobad-jp/.github/blob/main/docs/architecture.md)、[TypeScript規約](https://github.com/notsobad-jp/.github/blob/main/docs/typescript.md)、[サービスの設計](docs/architecture.md) |
| ログイン・ゲスト・所有者の確認 | [認証と認可](docs/auth.md) |
| 画面・導線 | [共通UI規約](https://github.com/notsobad-jp/.github/blob/main/docs/ui.md)、[画面](docs/ui.md) |
| テスト・実サービスでの確認 | [共通テスト方針](https://github.com/notsobad-jp/.github/blob/main/docs/testing.md)、[テスト](docs/testing.md) |
| 旧アプリからの移行に関わる変更 | [暫定方針](docs/interim.md) |
| 開発環境の準備・デプロイ | [README](README.md) |

## 作業の決まり

- 検証の失敗をチェックの無効化や省略で回避しない。
- Workerの非機密設定は[Cloudflare設定](cloudflare.config.ts)を正本とする。秘密値はWorker secrets、ローカル設定は`.dev.vars`を使い、Gitへ含めない。
- push前に`pnpm run ci`を成功させる。
- デプロイは、対象と変更内容の承認を得てから行う。
