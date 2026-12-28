import type { ISheetRepository } from "@/domain/chart/sheetRepository.ts";
import type { ITimelineRepository } from "@/domain/timeline/timelineRepository.ts";
import type { Site } from "../../shared/site.ts";
import type { IAuthenticator, SignedInUser } from "./authenticator.ts";

export type WebDependencies = Readonly<{
  authenticator: IAuthenticator;
  // 頻度制限の範囲内ならtrueを返す。
  canCreateTimeline: (key: string) => Promise<boolean>;
  canSendEmail: (key: string) => Promise<boolean>;
  sheetRepository: ISheetRepository;
  site: Site;
  timelineRepository: ITimelineRepository;
}>;

export type WebEnvironment = {
  Variables: { user?: SignedInUser };
};
