import type { IMagicLinkSender } from "@/domain/user/magicLinkSender.ts";

export function createResendMagicLinkSender(dependencies: {
  apiKey: string;
  apiUrl: string;
  fetch: typeof globalThis.fetch;
  from: string;
}): IMagicLinkSender {
  const { fetch } = dependencies;
  return {
    async send(email, url) {
      const response = await fetch(new URL("/emails", dependencies.apiUrl), {
        body: JSON.stringify({
          from: dependencies.from,
          subject: "THE TIMELINEのログイン用リンク",
          text: `次のリンクを開くと、THE TIMELINEにログインします。\n\n${url.href}\n\nリンクは15分間・一度限り有効です。ログインせずに作った年表を引き継ぐ場合は、年表を作ったブラウザで開いてください。\n心当たりがない場合は、このメールを破棄してください。`,
          to: [email],
        }),
        headers: {
          Authorization: `Bearer ${dependencies.apiKey}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        signal: AbortSignal.timeout(10_000),
      });
      await response.body?.cancel();
      // 宛先や応答の内容は、例外にもログにも残さない。
      if (!response.ok)
        throw new Error(
          `ログインメールを送信できませんでした: ${response.status}`,
        );
    },
  };
}
