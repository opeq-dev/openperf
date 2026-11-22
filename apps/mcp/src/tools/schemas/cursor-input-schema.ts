import { z } from "zod";

export const cursorInputSchema = z
  .string()
  .min(1)
  .optional()
  .describe("Cursor from the previous page's nextCursor.");
