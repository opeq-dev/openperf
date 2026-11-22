import { z } from "zod";

export const environmentsHiddenUpdateDto = z
  .object({ values: z.array(z.string().min(1).max(256)).max(100) })
  .meta({ id: "EnvironmentsHiddenUpdate" });

export type EnvironmentsHiddenUpdate = typeof environmentsHiddenUpdateDto._zod.output;
