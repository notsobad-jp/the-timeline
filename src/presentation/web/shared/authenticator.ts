import type { Email } from "@/domain/user/email/email.ts";
import type { UserId } from "@/domain/user/userId/userId.ts";

export type SignedInUser = Readonly<{
  // ゲストにはメールアドレスがない。
  email?: string;
  id: UserId;
}>;

// Cookieの発行と検証は認証ライブラリに任せ、画面は結果だけを扱う。
export interface IAuthenticator {
  findUser(
    headers: Headers,
  ): Promise<{ cookies: string[]; user?: SignedInUser }>;
  sendMagicLink(headers: Headers, email: Email): Promise<void>;
  signInAsGuest(
    headers: Headers,
  ): Promise<{ cookies: string[]; userId: UserId }>;
  signOut(headers: Headers): Promise<{ cookies: string[] }>;
  verifyMagicLink(request: Request): Promise<Response>;
}
