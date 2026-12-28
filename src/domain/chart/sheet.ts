import { z } from "zod";

// シートの列は利用者が自由に追加でき、年表の描画ライブラリの指定にも使われるため、限定しない。
export const Sheet = z
  .object({
    rows: z.array(z.record(z.string(), z.string())),
    title: z.string(),
  })
  .readonly();
export type Sheet = z.infer<typeof Sheet>;
