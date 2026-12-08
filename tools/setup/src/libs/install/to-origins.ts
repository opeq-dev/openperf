import { SERVICE_PORTS } from "../../constants";
import type { Site } from "../../types";

export const toOrigins = (site: Site) => {
  if (site.kind === "local") {
    return {
      dashboard: `http://localhost:${SERVICE_PORTS.dashboard}`,
      api: `http://localhost:${SERVICE_PORTS.api}`,
      ingest: `http://localhost:${SERVICE_PORTS.ingest}`,
      mcp: `http://localhost:${SERVICE_PORTS.mcp}`,
    };
  }

  return {
    dashboard: `https://${site.domain}`,
    api: `https://api.${site.domain}`,
    ingest: `https://ingest.${site.domain}`,
    mcp: `https://mcp.${site.domain}`,
  };
};
