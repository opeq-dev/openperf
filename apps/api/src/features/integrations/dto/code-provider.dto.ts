import { codeProviders } from "@openperf/server/postgres";
import { z } from "zod";

export const codeProviderSchema = z.enum(codeProviders).meta({ id: "CodeProvider" });
