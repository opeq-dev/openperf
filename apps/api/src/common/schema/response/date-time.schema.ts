import { z } from "zod";

export const dateTimeSchema = z.codec(z.date(), z.iso.datetime(), {
  decode: (date) => date.toISOString(),
  encode: (value) => new Date(value),
});
