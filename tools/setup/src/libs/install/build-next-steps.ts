import { DEPLOY_DOCS_URL } from "../../constants";
import type { Install } from "../../types";

const PROXY_STEPS = [
  "Point your HTTPS reverse proxy at the loopback ports:",
  "  dashboard → 127.0.0.1:3000",
  "  api       → 127.0.0.1:4000",
  "  ingest    → 127.0.0.1:4100 (allow 12 MB bodies)",
  "  mcp       → 127.0.0.1:4500",
  `  ${DEPLOY_DOCS_URL}`,
  "",
];

export const buildNextSteps = (install: Install) => {
  return [
    ...(install.proxy === "external" ? PROXY_STEPS : []),
    `Settings: ${install.directory}/.env.production`,
    "Apply changes:  openperf-setup up",
    "Update:         openperf-setup upgrade",
  ].join("\n");
};
