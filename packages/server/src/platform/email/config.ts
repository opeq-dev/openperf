import { z } from "zod";

export const emailEnvSchema = z.object({
  EMAIL_DELIVERY: z.enum(["resend", "log"]).default("resend"),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(1).optional(),
});
