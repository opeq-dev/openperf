import type { Platform } from "@openperf/shared";

import type { SeedPlatform } from "./constants";

interface IsSeededPlatformParams {
  platform: Platform;
  seed: SeedPlatform;
}

export const isSeededPlatform = (params: IsSeededPlatformParams): boolean =>
  params.seed === "all" || params.seed === params.platform;
