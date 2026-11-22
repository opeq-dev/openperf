import { issueProviders } from "@openperf/server/postgres";
import { z } from "zod";

export const issueProviderSchema = z.enum(issueProviders).meta({ id: "IssueProvider" });
