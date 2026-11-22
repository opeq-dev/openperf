import { z } from "zod";

export const environmentListResponse = z
  .object({ environments: z.array(z.string()), hidden: z.array(z.string()) })
  .meta({ id: "EnvironmentList" });

export type EnvironmentList = z.infer<typeof environmentListResponse>;
