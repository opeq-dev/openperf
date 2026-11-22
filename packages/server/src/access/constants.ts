import type { OrganizationSettings } from "./types";

export const API_TOKEN_PREFIX = "opt_";

export const API_TOKEN_TOUCH_INTERVAL_MS = 60_000;

export const DEFAULT_ORGANIZATION_SETTINGS: OrganizationSettings = {
  mcpEnabled: false,
};
