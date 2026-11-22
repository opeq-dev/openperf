import { inboundFilters } from "@openperf/shared";
import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import {
  projectColorSchema,
  projectDemoSchema,
  projectFrameworkSchema,
  projectTypeSchema,
} from "../dto";

export const projectSummaryResponse = z
  .object({
    id: z.string(),
    organizationId: z.string(),
    name: z.string(),
    slug: z.string(),
    type: projectTypeSchema,
    framework: projectFrameworkSchema.nullable(),
    color: projectColorSchema,
    dsn: z.string(),
    allowedOrigins: z.array(z.string()),
    filteredQueryParams: z.array(z.string()).nullable(),
    inboundFilters: z.array(z.enum(inboundFilters)),
    demo: projectDemoSchema.nullable(),
    createdAt: dateTimeSchema,
    updatedAt: dateTimeSchema,
  })
  .meta({ id: "ProjectSummary" });

export type ProjectSummary = z.input<typeof projectSummaryResponse>;
