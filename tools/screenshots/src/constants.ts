import { fileURLToPath } from "node:url";

import type { Shot } from "./types";

export const OUTPUT_DIRECTORY = fileURLToPath(
  new URL("../../../apps/web-corpsite/public/screenshots", import.meta.url),
);

export const OUTPUT_WIDTH = 1800;

export const SCHEMES = ["light", "dark"] as const;

export const SETTLE_MS = 5000;

export const VIEWPORT = { height: 900, width: 1440 };

export const SHOTS: Shot[] = [
  { name: "errors", path: "/errors" },
  { follow: "/errors/", name: "error-details", path: "/errors" },
  { name: "traces", path: "/traces" },
  { follow: "/traces/", name: "trace-details", path: "/traces" },
  { name: "logs", path: "/logs" },
  { name: "replays", path: "/replays" },
  {
    follow: "/replays/",
    name: "replay-details",
    path: "/replays",
    scrollToBottom: true,
    search: "?t=15",
  },
  { name: "performance-backend", path: "/performance/backend" },
  { name: "performance-transactions", path: "/performance/backend/transactions" },
  { name: "performance-queries", path: "/performance/backend/queries" },
  { name: "performance-frontend", path: "/performance/frontend" },
  {
    follow: "/performance/frontend/transaction",
    name: "performance-page",
    path: "/performance/frontend",
  },
  { name: "releases", path: "/releases" },
  { follow: "/releases/", name: "release-details", path: "/releases" },
  { name: "alerts-list", path: "/settings/organization/alerts" },
  { name: "alert-new", path: "/settings/organization/alerts/new" },
  { name: "notifications", path: "/settings/account/notifications" },
  { name: "integrations", path: "/settings/organization/integrations" },
  { name: "api", path: "/settings/organization/api" },
  {
    follow: "/settings/organization/api/webhooks/",
    name: "webhook",
    path: "/settings/organization/api",
  },
  { name: "organization-general", path: "/settings/organization/general" },
  { name: "members", path: "/settings/organization/members" },
  { name: "projects", path: "/settings/organization/projects" },
  {
    follow: "/settings/organization/projects/",
    name: "project-settings",
    path: "/settings/organization/projects",
  },
  { name: "environments", path: "/settings/organization/environments" },
  { name: "account-security", path: "/settings/account" },
  { name: "audit-log", path: "/settings/organization/audit" },
];
