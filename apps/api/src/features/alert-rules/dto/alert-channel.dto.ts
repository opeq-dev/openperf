import { z } from "zod";

import { alertProviderSchema } from "../../integrations";

export const alertChannelSchema = z
  .union([alertProviderSchema, z.literal("email")])
  .meta({ id: "AlertChannel" });
