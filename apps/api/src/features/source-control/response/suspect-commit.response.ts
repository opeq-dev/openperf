import { z } from "zod";

import { repositorySummaryResponse } from "../../integrations";
import { codeCommitResponse } from "./code-commit.response";

export const suspectCommitResponse = z
  .object({
    commit: codeCommitResponse,
    repository: repositorySummaryResponse,
    path: z.string(),
    line: z.number().int(),
    fileUrl: z.url().nullable(),
  })
  .meta({ id: "SuspectCommit" });

export type SuspectCommit = z.infer<typeof suspectCommitResponse>;

export const errorSuspectCommitResponse = z
  .object({ suspect: suspectCommitResponse.nullable() })
  .meta({ id: "ErrorSuspectCommit" });
