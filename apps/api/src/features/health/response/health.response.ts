import { z } from "zod";

export const liveResponse = z.object({ status: z.literal("ok") }).meta({ id: "Live" });

export const readyResponse = z
  .object({
    status: z.enum(["ok", "starting"]),
  })
  .meta({ id: "Ready" });

export type Live = z.infer<typeof liveResponse>;
export type Ready = z.infer<typeof readyResponse>;
