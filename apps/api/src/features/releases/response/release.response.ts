import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { releaseProjectResponse } from "./release-project.response";
import { releaseSummaryShape } from "./release-summary-shape";

export const releaseResponse = z
  .object({
    id: z.string(),
    version: z.string(),
    url: z.string().nullable(),
    releasedAt: dateTimeSchema.nullable(),
    createdAt: dateTimeSchema,
    ...releaseSummaryShape,
    projects: z.array(releaseProjectResponse),
  })
  .meta({ id: "Release" });

export type Release = z.input<typeof releaseResponse>;
