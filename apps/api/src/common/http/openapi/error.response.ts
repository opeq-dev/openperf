import { z } from "zod";

export const errorResponse = z
  .object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.unknown()).nullable(),
    requestId: z.string(),
  })
  .meta({ id: "ErrorResponse" });
