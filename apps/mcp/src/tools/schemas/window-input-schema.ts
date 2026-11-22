import { z } from "zod";

export const windowInputSchema = {
  from: z.iso
    .datetime()
    .optional()
    .describe("Start of the time range, ISO 8601. Defaults to 24 hours before `to`."),
  to: z.iso.datetime().optional().describe("End of the time range, ISO 8601. Defaults to now."),
};
