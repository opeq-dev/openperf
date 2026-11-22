import { logger } from "../logging";
import { createHealthRoutes } from "./create-health-routes";
import type { Healthz } from "./types";

const log = logger.child({ module: "health-server" });

interface ServeHealthParams {
  healthz: Healthz;
  port: number;
}

export const serveHealth = (params: ServeHealthParams) => {
  const server = Bun.serve({
    port: params.port,
    routes: createHealthRoutes(params.healthz),
    fetch: () => new Response("Not found", { status: 404 }),
  });
  log.info({ url: server.url.href }, "Health server listening");

  return server;
};
