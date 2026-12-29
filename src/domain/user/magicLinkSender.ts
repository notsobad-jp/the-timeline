import type { Email } from "./email/email.ts";

export interface IMagicLinkSender {
  send(email: Email, url: URL): Promise<void>;
}
