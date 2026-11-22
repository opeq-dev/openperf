import { alertProviders } from "@openperf/server/postgres";
import { z } from "zod";

export const alertProviderSchema = z.enum(alertProviders).meta({ id: "AlertProvider" });
