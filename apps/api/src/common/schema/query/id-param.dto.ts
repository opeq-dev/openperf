import { z } from "zod";

export const idParamDto = z
  .string()
  .max(64)
  .regex(/^[\w-]+$/u);
