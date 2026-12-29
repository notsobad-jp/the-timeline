import { z } from "zod";

// Googleスプレッドシートの公開IDをそのまま年表のIDとして使う。
export const TimelineId = z
  .string()
  .regex(/^[\w-]{10,200}$/, "年表のIDが正しくありません")
  .brand<"TimelineId">();
export type TimelineId = z.infer<typeof TimelineId>;
