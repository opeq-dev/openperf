import { z } from "zod";

import { codeMappingCreateDto } from "./code-mapping-create.dto";

export const codeMappingUpdateDto = codeMappingCreateDto
  .omit({ projectId: true })
  .partial()
  .meta({ id: "CodeMappingUpdate" });

export type CodeMappingUpdate = z.infer<typeof codeMappingUpdateDto>;
