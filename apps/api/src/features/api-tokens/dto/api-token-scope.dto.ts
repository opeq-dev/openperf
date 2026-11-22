import { apiTokenScopes } from "@openperf/server/postgres";
import { z } from "zod";

export const apiTokenScopeSchema = z.enum(apiTokenScopes).meta({ id: "ApiTokenScope" });
