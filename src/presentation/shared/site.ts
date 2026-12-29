// 画面をまたぐリンクと、公開環境だけで有効にする外部サービスの設定。
export type Site = Readonly<{
  gaMeasurementId?: string;
  // 確認用URLでは、広告を読み込まない。
  showsAds: boolean;
  viewerOrigin: string;
  webOrigin: string;
}>;

export const siteName = "THE TIMELINE(ザ・タイムライン)";
