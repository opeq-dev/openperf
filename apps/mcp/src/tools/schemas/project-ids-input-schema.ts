import { z } from "zod";

export const projectIdsInputSchema = z
  .array(z.string().min(1))
  .max(50)
  .optional()
  .describe("Project ids to search. Leave empty to search every project of the organization.");
