import { MCP_READ_SCOPE, MCP_WRITE_SCOPE } from "@openperf/shared";

import type { McpOAuth } from "../types";

export const protectedResourceRoute = (oauth: McpOAuth) => () =>
  Response.json(
    {
      resource: oauth.resource,
      authorization_servers: [oauth.authorizationServer],
      scopes_supported: [MCP_READ_SCOPE, MCP_WRITE_SCOPE],
      bearer_methods_supported: ["header"],
      resource_name: "OpenPerf",
    },
    { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } },
  );
