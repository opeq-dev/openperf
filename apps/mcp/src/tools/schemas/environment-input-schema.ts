import { z } from "zod";

export const environmentInputSchema = z
  .array(z.string().min(1))
  .max(20)
  .optional()
  .describe("Only include these environments, such as production.");
