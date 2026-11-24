import { afterAll, describe, expect, it } from "bun:test";

import { REPLAY_SEGMENTS_TABLE, serializeReplaySegment } from "@openperf/server/replays";
import { createObjectStorage } from "@openperf/server/storage";
import { buildTestLogRow, buildTestSpanRow, createTestClickhouse } from "@openperf/server/testing";

import {
  createTestApp,
  createTestTenant,
  TEST_API_CLICKHOUSE_DATABASE,
  TEST_API_STORAGE,
} from "../../testing";

const app = await createTestApp();
const clickhouse = createTestClickhouse(TEST_API_CLICKHOUSE_DATABASE);
const storage = createObjectStorage(TEST_API_STORAGE);

afterAll(async () => {
  await app.close();
  await clickhouse.close();
});

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);
const sessionId = crypto.randomUUID().replaceAll("-", "");
const storageKey = `replays/${owner.projectId}/${sessionId}/0`;
const startedAt = Date.now() - 10 * 60_000;
const payload = '[{"type":4}]';

await storage?.write(storageKey, payload);

const row = serializeReplaySegment({
  projectId: owner.projectId,
  sessionId,
  segment: 0,
  startedAt: new Date(startedAt).toISOString(),
  endedAt: new Date(startedAt + 5000).toISOString(),
  storageKey,
  sizeBytes: payload.length,
  url: "https://shop.test/checkout",
  clicks: 1,
  errors: 0,
  activeMs: 2000,
  environment: "production",
  version: "2.14.0",
  userId: "",
  userName: "",
  userEmail: "",
  userAvatar: "",
  userUrl: "",
  browserName: "Chrome",
  browserVersion: "141.0.0",
  osName: "Mac OS",
  viewportWidth: 1440,
  viewportHeight: 900,
});

await clickhouse.insert({
  table: REPLAY_SEGMENTS_TABLE,
  columns: Object.keys(row),
  values: [row],
});

const sessionTraceId = crypto.randomUUID().replaceAll("-", "");
const loggedAt = new Date(startedAt).toISOString().replace("Z", "000Z");
const span = buildTestSpanRow({
  project_id: owner.projectId,
  trace_id: sessionTraceId,
  span_id: crypto.randomUUID().slice(0, 16),
  start_time: loggedAt,
  end_time: loggedAt,
  attributes: { "session.id": sessionId },
});
const log = buildTestLogRow({
  id: crypto.randomUUID(),
  project_id: owner.projectId,
  trace_id: sessionTraceId,
  timestamp: loggedAt,
  observed_at: loggedAt,
});

await clickhouse.insert({ table: "spans", columns: Object.keys(span), values: [span] });
await clickhouse.insert({ table: "logs", columns: Object.keys(log), values: [log] });

const window = new URLSearchParams({
  from: new Date(startedAt - 60 * 60_000).toISOString(),
  to: new Date(Date.now() + 60_000).toISOString(),
}).toString();

describe("replays", () => {
  it("should list a session only to its own organization", async () => {
    const own = await owner.request({ url: `/api/v1/replays?${window}` });
    const foreign = await outsider.request({ url: `/api/v1/replays?${window}` });

    expect(own.json()).toMatchObject({ data: [expect.objectContaining({ sessionId })] });
    expect(foreign.json()).toMatchObject({ data: [] });
  });

  it("should list the logs of a session only to its own organization", async () => {
    const url = `/api/v1/logs?${window}&sessionId=${sessionId}`;
    const own = await owner.request({ url });
    const foreign = await outsider.request({ url });

    expect(own.json()).toMatchObject({
      data: [expect.objectContaining({ traceId: sessionTraceId })],
    });
    expect(foreign.json()).toMatchObject({ data: [] });
  });

  it("should open a session for its own organization only", async () => {
    const url = `/api/v1/replays/${sessionId}`;

    expect((await owner.request({ url })).json()).toMatchObject({ sessionId });
    expect((await outsider.request({ url })).statusCode).toBe(404);
  });

  it("should send the stored segments only to the session's organization", async () => {
    const url = `/api/v1/replays/${sessionId}/segments?from=0&to=0`;
    const own = await owner.request({ url });
    const foreign = await outsider.request({ url });

    expect(own.headers["content-type"]).toBe("application/octet-stream");
    expect(own.rawPayload.subarray(4).toString()).toBe(payload);
    expect(own.rawPayload.readUInt32BE(0)).toBe(payload.length);
    expect(foreign.rawPayload).toHaveLength(0);
  });
});
