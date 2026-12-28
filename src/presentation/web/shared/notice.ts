// 操作後の移動先で表示する文言。URLの値をそのまま表示しないよう、ここで対応付ける。
const notices = {
  created: "年表の作成が完了しました！",
  deleted: "年表が削除されました",
  loggedIn: "ログインしました",
  loggedOut: "ログアウトしました",
  titleUpdated: "タイトルを更新しました",
} as const;

export type NoticeName = keyof typeof notices;

export function findNotice(name?: string): string | undefined {
  return name && Object.hasOwn(notices, name)
    ? notices[name as NoticeName]
    : undefined;
}
