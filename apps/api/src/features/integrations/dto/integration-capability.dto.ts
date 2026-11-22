import { integrationCapabilities } from "@openperf/server/postgres";
import { z } from "zod";

export const integrationCapabilitySchema = z
  .enum(integrationCapabilities)
  .meta({ id: "IntegrationCapability" });
