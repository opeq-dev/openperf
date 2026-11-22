import type { RateLimiter } from "@openperf/server/http";
import {
  IngestProjectQuotaError,
  IngestQueueFullError,
  IngestQueueUnavailableError,
  IngestRequestTooLargeError,
} from "@openperf/server/ingest";
import { assignLogContext } from "@openperf/server/logging";
import {
  isCrawler,
  MalformedOtlpBodyError,
  UnsupportedOtlpEncodingError,
} from "@openperf/server/otlp";

import { authenticateProjectKey, type ProjectKeyResolver } from "../auth/project-key";
import { BodyTooLargeError } from "../http/body-too-large-error";
import { createJsonError } from "../http/create-json-error";
import { createOtlpSuccess } from "../http/create-otlp-success";
import { decompressBody } from "../http/decompress-body";
import { getRequestContext } from "../http/get-request-context";
import { MalformedContentEncodingError } from "../http/malformed-content-encoding-error";
import { UnsupportedContentEncodingError } from "../http/unsupported-content-encoding-error";
import { warnUntrustedForwarding } from "../http/warn-untrusted-forwarding";
import type { IngestDeduplicator } from "../idempotency/ingest-deduplicator";
import type { IngestService } from "../ingest/ingest.service";
import { QUEUE_RETRY_AFTER_MS } from "./constants";

export interface RouteDeps {
  deduplicator: Pick<IngestDeduplicator, "isDuplicate" | "remember" | "toKey">;
  ingest: Pick<IngestService, "ingestLogs" | "ingestTraces">;
  ipLimiter: Pick<RateLimiter, "consume">;
  isTrustedProxy: (address: string) => boolean;
  limiter: Pick<RateLimiter, "consume">;
  maxBodyBytes: number;
  resolveKey: ProjectKeyResolver;
}

const mapError = (error: unknown, request: Request): Response => {
  if (error instanceof IngestQueueFullError) {
    return createJsonError({
      status: 429,
      message: "Ingestion queue is full",
      request,
      retryAfterMs: QUEUE_RETRY_AFTER_MS,
    });
  }

  if (error instanceof IngestProjectQuotaError) {
    return createJsonError({
      status: 429,
      message: "Project ingestion quota exceeded",
      request,
      retryAfterMs: error.retryAfterMs,
    });
  }

  if (error instanceof IngestQueueUnavailableError) {
    assignLogContext({ err: error });
    return createJsonError({
      status: 503,
      message: "Ingestion is unavailable",
      request,
      retryAfterMs: QUEUE_RETRY_AFTER_MS,
    });
  }

  if (
    error instanceof UnsupportedOtlpEncodingError ||
    error instanceof UnsupportedContentEncodingError
  ) {
    return createJsonError({ status: 415, message: error.message, request });
  }

  if (error instanceof BodyTooLargeError) {
    return createJsonError({ status: 413, message: error.message, request });
  }

  if (error instanceof IngestRequestTooLargeError) {
    return createJsonError({
      status: 413,
      message: "Telemetry in the request is too large once decoded",
      request,
    });
  }

  if (
    error instanceof MalformedOtlpBodyError ||
    error instanceof MalformedContentEncodingError ||
    error instanceof SyntaxError
  ) {
    return createJsonError({ status: 400, message: "Malformed OTLP payload", request });
  }

  assignLogContext({ err: error });
  return createJsonError({ status: 500, message: "Ingestion failed", request });
};

export const otlpRoute = (deps: RouteDeps, signal: "logs" | "traces") => {
  return async (
    request: Request,
    server: Pick<Bun.Server<undefined>, "requestIP">,
  ): Promise<Response> => {
    try {
      warnUntrustedForwarding({ request, server, isTrustedProxy: deps.isTrustedProxy });

      const context = getRequestContext({ request, server, isTrustedProxy: deps.isTrustedProxy });

      const addressRetryAfterMs = context.clientAddress
        ? await deps.ipLimiter.consume(`ip:${context.clientAddress}`)
        : null;

      if (addressRetryAfterMs !== null) {
        return createJsonError({
          status: 429,
          message: "Rate limit exceeded",
          request,
          retryAfterMs: addressRetryAfterMs,
        });
      }

      const identity = await authenticateProjectKey(request, deps.resolveKey);

      if (identity instanceof Response) {
        return identity;
      }

      assignLogContext({ projectId: identity.projectId });

      const retryAfterMs = await deps.limiter.consume(identity.projectId);

      if (retryAfterMs !== null) {
        return createJsonError({
          status: 429,
          message: "Rate limit exceeded",
          request,
          retryAfterMs,
        });
      }

      if (
        identity.inboundFilters.includes("web_crawlers") &&
        request.headers.has("origin") &&
        isCrawler(context.userAgent)
      ) {
        assignLogContext({ crawler: true });
        return createOtlpSuccess({ request, signal });
      }

      const body = await decompressBody(request, deps.maxBodyBytes);

      const duplicateKey = deps.deduplicator.toKey({ body, projectId: identity.projectId, signal });

      if (await deps.deduplicator.isDuplicate(duplicateKey)) {
        return createOtlpSuccess({ request, signal });
      }

      const payload = {
        projectId: identity.projectId,
        filteredQueryParams: identity.filteredQueryParams,
        inboundFilters: identity.inboundFilters,
        body,
        contentType: request.headers.get("content-type") ?? "application/json",
        context,
      };

      const rejected =
        signal === "logs"
          ? (await deps.ingest.ingestLogs(payload)).rejectedLogRecords
          : (await deps.ingest.ingestTraces(payload)).rejectedSpans;

      await deps.deduplicator.remember(duplicateKey);

      return createOtlpSuccess({ request, signal, rejected });
    } catch (error) {
      return mapError(error, request);
    }
  };
};
