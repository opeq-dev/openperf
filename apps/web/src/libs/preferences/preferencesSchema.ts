import { accentIds } from "@openperf/deft";
import { z } from "zod";

import { THEMES } from "./constants";

export const preferencesSchema = z.object({
  use24Hour: z.boolean().catch(true),
  timeZone: z.enum(["local", "utc"]).catch("local"),
  firstDay: z.enum(["monday", "sunday", "saturday"]).catch("monday"),
  reduceMotion: z.boolean().catch(false),
  theme: z.enum(THEMES).catch("system"),
  accent: z.enum(["neutral", ...accentIds]).catch("cobalt"),
});

export type Preferences = z.infer<typeof preferencesSchema>;
