import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";

export const deployResponse = z
  .object({
    id: z.string(),
    releaseId: z.string(),
    projectId: z.string(),
    version: z.string(),
    environment: z.string(),
    name: z.string().nullable(),
    url: z.string().nullable(),
    startedAt: dateTimeSchema.nullable(),
    finishedAt: dateTimeSchema,
    createdAt: dateTimeSchema,
  })
  .meta({ id: "Deploy" });
