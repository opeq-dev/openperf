import { integrationProviders } from "@openperf/server/postgres";
import { z } from "zod";

export const integrationProviderSchema = z
  .enum(integrationProviders)
  .meta({ id: "IntegrationProvider" });
