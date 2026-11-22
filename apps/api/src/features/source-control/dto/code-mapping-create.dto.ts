import { z } from "zod";

export const codeMappingCreateDto = z
  .object({
    projectId: z.string().min(1).max(64),
    repositoryId: z.string().min(1).max(64),
    stackRoot: z.string().trim().max(512),
    sourceRoot: z.string().trim().max(512),
  })
  .meta({ id: "CodeMappingCreate" });

export type CodeMappingCreate = z.infer<typeof codeMappingCreateDto>;
