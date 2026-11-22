import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { Integrations } from "@openperf/server/integrations";

import { INTEGRATIONS } from "../features/integrations/libs";

export const getTestIntegrations = (app: NestFastifyApplication) =>
  app.get<typeof INTEGRATIONS, Integrations>(INTEGRATIONS);
