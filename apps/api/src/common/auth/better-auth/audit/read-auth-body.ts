import { z } from "zod";

const authBodySchema = z
  .object({
    accept: z.boolean().optional(),
    email: z.string().optional(),
    oauth_query: z.string().optional(),
    organizationId: z.string().optional(),
    scope: z.string().optional(),
  })
  .catch({});

export const readAuthBody = (body: unknown) => authBodySchema.parse(body);
