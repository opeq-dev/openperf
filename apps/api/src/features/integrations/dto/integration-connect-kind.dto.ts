import { connectKinds } from "@openperf/server/integrations";
import { z } from "zod";

export const integrationConnectKindSchema = z
  .enum(connectKinds)
  .meta({ id: "IntegrationConnectKind" });
