import { z } from "zod";

export const githubEnvSchema = z.object({
  GITHUB_APP_ID: z.string().min(1).optional(),
  GITHUB_APP_SLUG: z.string().min(1).optional(),
  GITHUB_APP_PRIVATE_KEY: z
    .string()
    .min(1)
    .transform((value) => value.replaceAll(String.raw`\n`, "\n"))
    .optional(),
  GITHUB_CLIENT_ID: z.string().min(1).optional(),
  GITHUB_CLIENT_SECRET: z.string().min(1).optional(),
});
