import { filterUrl } from "@openperf/shared/url-filter";
import type { S3Client } from "bun";

import { parseUserAgent, type RequestContext } from "../otlp";
import {
  REPLAY_MAX_FUTURE_MS,
  REPLAY_MAX_PAST_MS,
  REPLAY_MAX_SEGMENT_SPAN_MS,
  REPLAY_SEGMENT_MAX_BYTES,
} from "./constants";
import { getReplayKey } from "./get-replay-key";
import { MalformedReplayError } from "./malformed-replay-error";
import { measureGzipSize } from "./measure-gzip-size";
import type { ReplaySegment } from "./replay-segment";
import { splitReplayBody } from "./split-replay-body";

interface StoreReplaySegmentParams {
  body: Uint8Array<ArrayBuffer>;
  context: Pick<RequestContext, "userAgent">;
  filteredQueryParams: null | readonly string[];
  nowMs: number;
  projectId: string;
  storage: Pick<S3Client, "write">;
}

export const storeReplaySegment = async ({
  body,
  context,
  filteredQueryParams,
  nowMs,
  projectId,
  storage,
}: StoreReplaySegmentParams): Promise<ReplaySegment> => {
  const { header, payload } = splitReplayBody(body);

  if (
    header.startedAt < nowMs - REPLAY_MAX_PAST_MS ||
    header.startedAt > nowMs + REPLAY_MAX_FUTURE_MS ||
    header.endedAt < header.startedAt ||
    header.endedAt - header.startedAt > REPLAY_MAX_SEGMENT_SPAN_MS
  ) {
    throw new MalformedReplayError("Replay segment is dated outside the accepted time window");
  }

  await measureGzipSize({ maxBytes: REPLAY_SEGMENT_MAX_BYTES, payload });

  const storageKey = getReplayKey({ ...header, projectId });
  const agent = parseUserAgent(context.userAgent);

  await storage.write(storageKey, payload, { type: "application/json" });

  return {
    projectId,
    sessionId: header.sessionId,
    segment: header.segment,
    startedAt: new Date(header.startedAt).toISOString(),
    endedAt: new Date(header.endedAt).toISOString(),
    storageKey,
    sizeBytes: payload.byteLength,
    url: filterUrl({ filteredQueryParams, url: header.url }),
    clicks: header.clicks,
    errors: header.errors,
    activeMs: header.activeMs,
    environment: header.environment ?? "",
    version: header.release ?? "",
    userId: header.user?.id ?? "",
    userName: header.user?.name ?? "",
    userEmail: header.user?.email ?? "",
    userAvatar: header.user?.avatar ?? "",
    userUrl: header.user?.url ?? "",
    browserName: agent.browser.name ?? "",
    browserVersion: agent.browser.version ?? "",
    osName: agent.os.name ?? "",
    viewportWidth: header.viewport.width,
    viewportHeight: header.viewport.height,
  };
};
