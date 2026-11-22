import { z } from "zod";

export const traceIdSchema = z
  .string()
  .regex(/^[0-9a-f]{1,32}$/iu)
  .toLowerCase();
