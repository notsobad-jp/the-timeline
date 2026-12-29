import type { BetterAuthOptions } from "better-auth";
import { anonymous, magicLink } from "better-auth/plugins";
import { Email } from "@/domain/user/email/email.ts";
import type { IMagicLinkSender } from "@/domain/user/magicLinkSender.ts";
import { UserId } from "@/domain/user/userId/userId.ts";

const daySeconds = 86_400;

export function createAuthOptions(dependencies: {
  database: BetterAuthOptions["database"];
  magicLinkSender: IMagicLinkSender;
  onGuestLinked: (guestId: UserId, userId: UserId) => Promise<void>;
  origin: string;
  secret: string;
}) {
  return {
    baseURL: dependencies.origin,
    database: dependencies.database,
    plugins: [
      anonymous({
        onLinkAccount: ({ anonymousUser, newUser }) =>
          dependencies.onGuestLinked(
            UserId.parse(anonymousUser.user.id),
            UserId.parse(newUser.user.id),
          ),
      }),
      magicLink({
        expiresIn: 15 * 60,
        sendMagicLink: ({ email, url }) =>
          dependencies.magicLinkSender.send(Email.parse(email), new URL(url)),
        storeToken: "hashed",
      }),
    ],
    // 公開する入口ごとに、Workerの頻度制限を使う。
    rateLimit: { enabled: false },
    secret: dependencies.secret,
    // ゲストは再ログインできないため、Cookieに設定できる上限まで保つ。
    session: { expiresIn: 400 * daySeconds, updateAge: daySeconds },
    telemetry: { enabled: false },
  } satisfies BetterAuthOptions;
}
