import { z } from "zod";

export const clientConfigSchema = z.object({
  batch: z.number(),
  concurrency: z.number(),
  index: z.number(),
  key: z.string(),
  seconds: z.number(),
  signal: z.enum(["logs", "traces"]),
  url: z.string(),
});

export type ClientConfig = z.infer<typeof clientConfigSchema>;
