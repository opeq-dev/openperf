import { RELEASE_VERSION_MAX_LENGTH, RELEASE_VERSION_PATTERN } from "@openperf/shared/releases";
import { z } from "zod";

export const releaseVersionDto = z
  .string()
  .trim()
  .min(1)
  .max(RELEASE_VERSION_MAX_LENGTH)
  .regex(RELEASE_VERSION_PATTERN, "Version must not contain spaces or slashes");
