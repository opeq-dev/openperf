import { z } from "zod";

export const releaseCommitsQueryDto = z.object({ projectId: z.string().min(1).max(64) });

export type ReleaseCommitsQuery = z.infer<typeof releaseCommitsQueryDto>;
