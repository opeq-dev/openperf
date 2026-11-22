import { z } from "zod";

import { dateTimeSchema } from "../../../common/schema";

export const integrationConnectResponse = z
  .object({
    url: z.url(),
    expiresAt: dateTimeSchema,
  })
  .meta({ id: "IntegrationConnect" });
