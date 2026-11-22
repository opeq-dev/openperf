import { inboundFilters } from "@openperf/shared";
import { z } from "zod";

import { projectColorSchema } from "./project-color.dto";
import { projectFrameworkSchema } from "./project-framework.dto";

export const projectUpdateDto = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    allowedOrigins: z.array(z.url()).max(20).optional(),
    filteredQueryParams: z.array(z.string().trim().min(1).max(64)).max(50).nullable().optional(),
    inboundFilters: z.array(z.enum(inboundFilters)).optional(),
    framework: projectFrameworkSchema.nullable().optional(),
    color: projectColorSchema.optional(),
  })
  .refine(
    (value) =>
      value.name !== undefined ||
      value.allowedOrigins !== undefined ||
      value.filteredQueryParams !== undefined ||
      value.inboundFilters !== undefined ||
      value.framework !== undefined ||
      value.color !== undefined,
    { message: "Nothing to update" },
  )
  .meta({ id: "ProjectUpdate" });

export type ProjectUpdate = z.infer<typeof projectUpdateDto>;
