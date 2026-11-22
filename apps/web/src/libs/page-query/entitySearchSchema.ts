import { z } from "zod";

import { scopeSearchSchema } from "./scopeSearchSchema";
import { windowParamSchema } from "./windowParamSchema";

export const entitySearchSchema = scopeSearchSchema.extend({
  window: z
    .string()
    .refine((value) => windowParamSchema.safeParse(value).success)
    .optional()
    .catch(undefined),
});
