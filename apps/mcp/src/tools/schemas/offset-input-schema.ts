import { z } from "zod";

export const offsetInputSchema = z
  .number()
  .int()
  .min(0)
  .max(10_000)
  .default(0)
  .describe("Number of items to skip, for paging.");
