import { z } from "zod";

export const errorIssueCreateDto = z
  .object({
    integrationId: z.string().min(1).max(64),
    teamId: z.string().min(1).max(128),
    title: z.string().trim().min(1).max(255),
    description: z.string().max(10_000),
  })
  .meta({ id: "ErrorIssueCreate" });

export type ErrorIssueCreate = z.infer<typeof errorIssueCreateDto>;
