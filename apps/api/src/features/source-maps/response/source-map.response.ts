import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";

export const sourceMapResponse = z
  .object({
    id: z.string(),
    file: z.string(),
    size: z.number().int(),
    sha256: z.string(),
    createdAt: dateTimeSchema,
  })
  .meta({ id: "SourceMap" });
