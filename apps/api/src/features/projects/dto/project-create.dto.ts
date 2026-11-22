import { z } from "zod";

import { projectColorSchema } from "./project-color.dto";
import { projectFrameworkSchema } from "./project-framework.dto";
import { projectTypeSchema } from "./project-type.dto";

export const projectCreateDto = z
  .object({
    name: z.string().trim().min(1).max(80),
    type: projectTypeSchema,
    framework: projectFrameworkSchema.optional(),
    color: projectColorSchema.optional(),
  })
  .meta({ id: "ProjectCreate" });

export type ProjectCreate = z.infer<typeof projectCreateDto>;
