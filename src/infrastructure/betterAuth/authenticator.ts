import { betterAuth } from "better-auth";
import type { Email } from "@/domain/user/email/email.ts";
import { UserId } from "@/domain/user/userId/userId.ts";
import { createAuthOptions } from "./options.ts";

export function createAuthenticator(
  dependencies: Parameters<typeof createAuthOptions>[0],
) {
  const auth = betterAuth(createAuthOptions(dependencies));
  return {
    async findUser(headers: Headers) {
      const { headers: responseHeaders, response } = await auth.api.getSession({
        headers,
        returnHeaders: true,
      });
      return {
        cookies: responseHeaders.getSetCookie(),
        user: response
          ? {
              email: response.user.isAnonymous
                ? undefined
                : response.user.email,
              id: UserId.parse(response.user.id),
            }
          : undefined,
      };
    },
    async sendMagicLink(headers: Headers, email: Email) {
      await auth.api.signInMagicLink({
        body: {
          callbackURL: "/mypage?notice=loggedIn",
          email,
          errorCallbackURL: "/login",
        },
        headers,
      });
    },
    async signInAsGuest(headers: Headers) {
      const { headers: responseHeaders, response } =
        await auth.api.signInAnonymous({ headers, returnHeaders: true });
      return {
        cookies: responseHeaders.getSetCookie(),
        userId: UserId.parse(response.user.id),
      };
    },
    async signOut(headers: Headers) {
      const { headers: responseHeaders } = await auth.api.signOut({
        headers,
        returnHeaders: true,
      });
      return { cookies: responseHeaders.getSetCookie() };
    },
    verifyMagicLink: (request: Request) => auth.handler(request),
  };
}
