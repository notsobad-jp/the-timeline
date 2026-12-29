import { z } from "zod";

export const Email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email())
  .brand<"Email">();
export type Email = z.infer<typeof Email>;
