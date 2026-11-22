import { z } from "zod";

import { idParamDto } from "../../../common/schema";
import { httpUrlDto } from "./http-url.dto";

export const deployCreateDto = z
  .object({
    environment: z.string().trim().min(1).max(100),
    projectIds: z.array(idParamDto).min(1).max(100).optional(),
    name: z.string().trim().min(1).max(200).optional(),
    url: httpUrlDto.optional(),
    startedAt: z.iso.datetime().optional(),
    finishedAt: z.iso.datetime().optional(),
  })
  .refine(
    (value) =>
      !value.startedAt ||
      Date.parse(value.startedAt) <= (value.finishedAt ? Date.parse(value.finishedAt) : Date.now()),
    { message: "startedAt must not be after finishedAt", path: ["startedAt"] },
  )
  .meta({ id: "DeployCreate" });

export type DeployCreate = z.infer<typeof deployCreateDto>;
