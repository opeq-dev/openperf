import { z } from "zod";

import { releaseVersionDto } from "../../../common/schema";

export const releaseProjectUpsertDto = z
  .object({
    version: releaseVersionDto.optional(),
    ref: z.string().trim().min(1).max(255).nullable().optional(),
  })
  .meta({ id: "ReleaseProjectUpsert" });

export type ReleaseProjectUpsert = z.infer<typeof releaseProjectUpsertDto>;
