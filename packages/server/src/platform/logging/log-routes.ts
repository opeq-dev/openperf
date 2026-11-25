import { mapValues } from "radashi";

import { REQUEST_ID_HEADER } from "./constants";
import { logger } from "./logger";
import { readRequestId } from "./read-request-id";
import type { Route, RouteHandler } from "./types";
import { withLogContext } from "./with-log-context";

interface LogRoutesParams {
  isTrustedProxy: (address: string) => boolean;
  level?: "debug" | "info";
  routes: Record<string, Route | RouteHandler>;
}

const log = logger.child({ module: "http" });

export const logRoutes = ({ isTrustedProxy, level = "info", routes }: LogRoutesParams) => {
  const wrap = (route: string, handler: RouteHandler): RouteHandler => {
    return async (request, server) => {
      if (request.method === "OPTIONS") {
        return handler(request, server);
      }

      const startedAt = performance.now();
      const write = (status: number, err?: unknown) => {
        const target = status >= 500 ? "error" : level;

        if (!log.isLevelEnabled(target)) {
          return;
        }

        log[target](
          {
            method: request.method,
            route,
            status,
            durationMs: Math.round(performance.now() - startedAt),
            ...(err === undefined ? {} : { err }),
          },
          `${request.method} ${route} ${status}`,
        );
      };

      return withLogContext(
        {
          requestId: readRequestId({
            address: server.requestIP(request)?.address,
            header: request.headers.get(REQUEST_ID_HEADER),
            isTrustedProxy,
          }),
        },
        async () => {
          try {
            const response = await handler(request, server);
            write(response.status);
            return response;
          } catch (error) {
            write(500, error);
            throw error;
          }
        },
      );
    };
  };

  return mapValues(routes, (route, path) => {
    if (typeof route === "function") {
      return wrap(path, route);
    }

    return mapValues(route, (handler) => handler && wrap(path, handler));
  });
};
