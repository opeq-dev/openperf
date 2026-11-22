import { z } from "zod";

import { TIME_RANGES } from "@/libs/time-window";

import { WINDOW_SEPARATOR } from "./constants";

export const windowParamSchema = z.union([
  z.enum(TIME_RANGES).transform((range) => ({ range })),
  z
    .string()
    .transform((value) => value.split(WINDOW_SEPARATOR))
    .pipe(z.tuple([z.iso.datetime({ offset: true }), z.iso.datetime({ offset: true })]))
    .refine(([from, to]) => Date.parse(from) < Date.parse(to))
    .transform(([from, to]) => ({ from, to })),
]);
