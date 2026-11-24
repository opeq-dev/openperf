import { readFileSync } from "node:fs";

import { z } from "zod";

import { CONTEXT_FILE } from "./constants";
import type { E2eContext } from "./types";

const projectSchema = z.object({
  dsn: z.string(),
  id: z.string(),
});

const e2eContextSchema = z.object({
  apiToken: z.string(),
  cookie: z.string(),
  organizationId: z.string(),
  projects: z.object({
    browser: projectSchema,
    bun: projectSchema,
    node: projectSchema,
  }),
  release: z.string(),
});

let cached: E2eContext | undefined;

export const getE2eContext = (): E2eContext => {
  cached ??= e2eContextSchema.parse(JSON.parse(readFileSync(CONTEXT_FILE, "utf8")));
  return cached;
};
