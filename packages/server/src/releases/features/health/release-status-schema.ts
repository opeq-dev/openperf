import { z } from "zod";

import { releaseStatuses } from "./constants";

export const releaseStatusSchema = z.enum(releaseStatuses).meta({ id: "ReleaseStatus" });

export type ReleaseStatus = z.infer<typeof releaseStatusSchema>;
