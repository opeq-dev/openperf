import { z } from "zod";

export const errorGroupIdInputSchema = z
  .string()
  .min(1)
  .max(64)
  .describe("Error group id from list_error_groups.");
