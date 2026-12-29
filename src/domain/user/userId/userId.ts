import { z } from "zod";

// Firebaseから引き継いだUIDとBetter Authの発行したIDが混在するため、形式を限定しない。
export const UserId = z.string().min(1).max(128).brand<"UserId">();
export type UserId = z.infer<typeof UserId>;
