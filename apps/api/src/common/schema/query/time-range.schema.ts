import { z } from "zod";

const MAX_RANGE_MS = 90 * 24 * 60 * 60 * 1000;

export const timeRangeSchema = z
  .object({
    from: z.iso.datetime(),
    to: z.iso.datetime(),
  })
  .refine((value) => Date.parse(value.from) < Date.parse(value.to), {
    message: "from must precede to",
    path: ["from"],
  })
  .refine((value) => Date.parse(value.to) - Date.parse(value.from) <= MAX_RANGE_MS, {
    message: "Range must not exceed 90 days",
    path: ["to"],
  });
