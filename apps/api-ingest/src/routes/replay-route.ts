import type { RateLimiter } from "@openperf/server/http";
import type { S3Client } from "bun";

import type { ProjectKeyResolver } from "../auth/project-key";
import { createJsonError } from "../http/create-json-error";
import { getCorsHeaders } from "../http/get-cors-headers";
import type { InFlightBytes } from "../http/in-flight-bytes";
import type { IngestService } from "../ingest/ingest-service";
import { admitRequest, type RequestLimiter } from "./admit-request";
import { mapIngestError } from "./map-ingest-error";
import { withRequestBody } from "./with-request-body";

export interface ReplayRouteDeps {
  authFailLimiter?: RequestLimiter | undefined;
  inFlight?: InFlightBytes | undefined;
  ingest: Pick<IngestService, "ingestReplay">;
  ipLimiter: RequestLimiter;
  isTrustedProxy: (address: string) => boolean;
  limiter: RequestLimiter;
  maxBodyBytes: number;
  replayLimiter: Pick<RateLimiter, "consume">;
  resolveKey: ProjectKeyResolver;
  storage: null | Pick<S3Client, "write">;
}

export const replayRoute = (deps: ReplayRouteDeps) => {
  return async (
    request: Request,
    server: Pick<Bun.Server<undefined>, "requestIP">,
  ): Promise<Response> => {
    try {
      const admitted = await admitRequest({ deps, request, server });

      if (admitted instanceof Response) {
        return admitted;
      }

      const { context, identity } = admitted;

      if (!deps.storage) {
        return createJsonError({
          status: 404,
          message: "Session replays need object storage",
          request,
        });
      }

      if (admitted.isCrawler) {
        return new Response(null, { status: 204, headers: getCorsHeaders(request) });
      }

      const { storage } = deps;

      return await withRequestBody({
        request,
        maxBodyBytes: deps.maxBodyBytes,
        inFlight: deps.inFlight,
        handle: async (body) => {
          const retryAfterMs = await deps.replayLimiter.consume(
            identity.projectId,
            body.byteLength,
          );

          if (retryAfterMs !== null) {
            return createJsonError({
              status: 429,
              message: "Project replay quota exceeded",
              request,
              retryAfterMs,
            });
          }

          await deps.ingest.ingestReplay({
            body,
            context,
            filteredQueryParams: identity.filteredQueryParams,
            projectId: identity.projectId,
            storage,
          });

          return new Response(null, { status: 204, headers: getCorsHeaders(request) });
        },
      });
    } catch (error) {
      return mapIngestError(error, request);
    }
  };
};
