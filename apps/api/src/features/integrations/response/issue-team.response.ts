import { z } from "zod";

export const issueTeamResponse = z
  .object({ id: z.string(), key: z.string(), name: z.string() })
  .meta({ id: "IssueTeam" });
