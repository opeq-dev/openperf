import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";
import { issueProviderSchema } from "../../integrations";

export const errorGroupIssueResponse = z
  .object({
    provider: issueProviderSchema,
    identifier: z.string(),
    title: z.string(),
    url: z.url(),
    createdAt: dateTimeSchema,
  })
  .meta({ id: "ErrorGroupIssue" });
