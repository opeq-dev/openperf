import { z } from "zod";

export const replaySchema = z.object({
  environment: z.string(),
  errorCount: z.number(),
  projectId: z.string(),
  release: z.string(),
  segmentCount: z.number(),
  url: z.string(),
});

export type Replay = z.infer<typeof replaySchema>;
