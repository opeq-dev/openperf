import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { repositorySummaryResponse } from "../../integrations";

export const codeMappingResponse = z
  .object({
    id: z.string(),
    projectId: z.string(),
    repository: repositorySummaryResponse,
    stackRoot: z.string(),
    sourceRoot: z.string(),
    createdAt: dateTimeSchema,
  })
  .meta({ id: "CodeMapping" });

export type CodeMapping = z.input<typeof codeMappingResponse>;
