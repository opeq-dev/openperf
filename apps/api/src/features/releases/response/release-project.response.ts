import { z } from "zod";

import { releaseSummaryShape } from "./release-summary-shape";

export const releaseProjectResponse = z
  .object({
    id: z.string(),
    projectId: z.string(),
    version: z.string(),
    previousVersion: z.string().nullable(),
    ref: z.string().nullable(),
    ...releaseSummaryShape,
  })
  .meta({ id: "ReleaseProject" });

export type ReleaseProject = z.infer<typeof releaseProjectResponse>;
