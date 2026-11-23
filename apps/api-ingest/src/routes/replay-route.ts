import type { RateLimiter } from "@openperf/server/http";
import { assignLogContext } from "@openperf/server/logging";
import { isCrawler } from "@openperf/server/otlp";
import { MalformedReplayError, ReplayTooLargeError } from "@openperf/server/replays";
import type { S3Client } from "bun";

import type { ProjectKeyResolver } from "../auth/project-key";
import { BodyTooLargeError } from "../http/body-too-large-error";
import { createJsonError } from "../http/create-json-error";
import { decompressBody } from "../http/decompress-body";
import { getCorsHeaders } from "../http/get-cors-headers";
import type { IngestService } from "../ingest/ingest.service";
import { admitRequest } from "./admit-request";
import { mapQueueError } from "./map-queue-error";

export interface ReplayRouteDeps {
  ingest: Pick<IngestService, "ingestReplay">;
  ipLimiter: Pick<RateLimiter, "consume">;
  isTrustedProxy: (address: string) => boolean;
  limiter: Pick<RateLimiter, "consume">;
  maxBodyBytes: number;
  replayLimiter: Pick<RateLimiter, "consume">;
  resolveKey: ProjectKeyResolver;
  storage: null | Pick<S3Client, "write">;
}

const mapError = (error: unknown, request: Request): Response => {
  const queueError = mapQueueError(error, request);

  if (queueError) {
    return queueError;
  }

  if (error instanceof BodyTooLargeError || error instanceof ReplayTooLargeError) {
    return createJsonError({ status: 413, message: error.message, request });
  }

  if (error instanceof MalformedReplayError) {
    return createJsonError({ status: 400, message: error.message, request });
  }

  assignLogContext({ err: error });
  return createJsonError({ status: 500, message: "Ingestion failed", request });
};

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

      if (!(identity.inboundFilters.includes("web_crawlers") && isCrawler(context.userAgent))) {
        const body = await decompressBody(request, deps.maxBodyBytes);
        const retryAfterMs = await deps.replayLimiter.consume(identity.projectId, body.byteLength);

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
          storage: deps.storage,
        });
      }

      return new Response(null, { status: 204, headers: getCorsHeaders(request) });
    } catch (error) {
      return mapError(error, request);
    }
  };
};
