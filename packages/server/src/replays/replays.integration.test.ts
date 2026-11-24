import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { listLogs } from "../logs";
import { createCache } from "../platform/cache";
import type { TelemetryError } from "../platform/clickhouse";
import { ReadCache } from "../platform/clickhouse";
import {
  buildTestErrorRow,
  buildTestLogRow,
  buildTestSpanRow,
  createTestClickhouse,
  createTestDatabase,
} from "../testing";
import { findReplay } from "./find-replay";
import { listReplays } from "./list-replays";
import { readReplaySegments } from "./read-replay-segments";
import type { ReplaySegment } from "./replay-segment";
import { serializeReplaySegment } from "./serialize-replay-segment";

const clickhouse = createTestClickhouse();
const { client, database } = createTestDatabase();
const projectId = `replays-${crypto.randomUUID()}`;
const apiProjectId = `replays-api-${crypto.randomUUID()}`;
const base = Math.floor(Date.now() / 60_000) * 60_000 - 3 * 3_600_000;
const context = {
  cache: new ReadCache({ cache: createCache({ namespace: projectId }), clickhouse }),
  clickhouse,
};
const window = {
  from: new Date(base - 3_600_000).toISOString(),
  to: new Date(base + 3_600_000).toISOString(),
};

const nowMs = base + 3_600_000;
const expiredAtMs = base + 31 * 86_400_000;

const at = (seconds: number) => new Date(base + seconds * 1000).toISOString();

const segment = (overrides: Partial<ReplaySegment>): ReplaySegment => ({
  projectId,
  sessionId: "checkout",
  segment: 0,
  startedAt: at(0),
  endedAt: at(5),
  storageKey: "key",
  sizeBytes: 10,
  url: "https://shop.test/products",
  clicks: 0,
  errors: 0,
  activeMs: 0,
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
  ...overrides,
});

const list = (filter = {}, cursor?: string) => {
  return listReplays({
    context,
    cursor,
    filter: { ...window, ...filter },
    limit: 2,
    nowMs,
    projectIds: [projectId],
  });
};

beforeAll(async () => {
  const rows = [
    segment({ storageKey: "checkout/0", clicks: 1, activeMs: 2000 }),
    segment({
      segment: 1,
      startedAt: at(5),
      endedAt: at(10),
      storageKey: "checkout/1",
      sizeBytes: 20,
      url: "https://shop.test/checkout",
      clicks: 2,
      errors: 1,
      activeMs: 3000,
      userId: "user-1",
      userName: "Anna Kovacs",
      userAvatar: "https://cdn.test/anna.png",
    }),
    segment({ segment: 2, startedAt: at(10), endedAt: at(15), storageKey: "checkout/2" }),
    segment({
      sessionId: "pricing",
      startedAt: at(600),
      endedAt: at(630),
      storageKey: "pricing/0",
      url: "https://shop.test/pricing",
      environment: "staging",
    }),
    segment({
      sessionId: "search",
      startedAt: at(1200),
      endedAt: at(1210),
      storageKey: "search/0",
      url: "https://shop.test/search",
    }),
  ].map((row) => serializeReplaySegment(row));

  const errors = [
    buildTestErrorRow({
      id: "in-session",
      project_id: projectId,
      timestamp: at(7),
      message: "card declined",
      attributes: { "session.id": "checkout" },
    }),
    buildTestErrorRow({
      id: "other-session",
      project_id: projectId,
      timestamp: at(8),
      attributes: { "session.id": "pricing" },
    }),
    buildTestErrorRow({ id: "no-session", project_id: projectId, timestamp: at(9) }),
    buildTestErrorRow({
      id: "backend",
      project_id: apiProjectId,
      timestamp: at(6),
      message: "payment gateway timed out",
      trace_id: "trace-checkout",
    }),
    buildTestErrorRow({
      id: "backend-other-session",
      project_id: apiProjectId,
      timestamp: at(6),
      trace_id: "trace-pricing",
    }),
  ];
  const spans = [
    buildTestSpanRow({
      project_id: projectId,
      trace_id: "trace-checkout",
      span_id: "browser-checkout",
      start_time: at(6),
      end_time: at(7),
      attributes: { "session.id": "checkout" },
    }),
    buildTestSpanRow({
      project_id: projectId,
      trace_id: "trace-pricing",
      span_id: "browser-pricing",
      start_time: at(6),
      end_time: at(7),
      attributes: { "session.id": "pricing" },
    }),
  ];
  const logs = [
    buildTestLogRow({
      id: "backend-log",
      project_id: apiProjectId,
      timestamp: at(6),
      observed_at: at(6),
      body: "charge failed",
      trace_id: "trace-checkout",
    }),
    buildTestLogRow({
      id: "backend-log-other-session",
      project_id: apiProjectId,
      timestamp: at(6),
      observed_at: at(6),
      trace_id: "trace-pricing",
    }),
  ];

  await Promise.all([
    clickhouse.insert({
      table: "replay_segments",
      columns: Object.keys(rows[0] ?? {}),
      values: rows,
    }),
    clickhouse.insert({
      table: "error_events",
      columns: Object.keys(errors[0] ?? {}),
      values: errors,
    }),
    clickhouse.insert({ table: "spans", columns: Object.keys(spans[0] ?? {}), values: spans }),
    clickhouse.insert({ table: "logs", columns: Object.keys(logs[0] ?? {}), values: logs }),
  ]);
});

afterAll(async () => {
  await clickhouse.close();
  await client.close();
});

describe("replays", () => {
  it("should list sessions newest first with their totals, entry page and last known user", async () => {
    const first = await list();
    const second = await list({}, first.nextCursor ?? undefined);

    expect(first.data.map((replay) => replay.sessionId)).toEqual(["search", "pricing"]);
    expect(second.nextCursor).toBeNull();
    expect(second.data).toEqual([
      {
        projectId,
        sessionId: "checkout",
        startedAt: at(0),
        endedAt: at(15),
        durationMs: 15_000,
        activeMs: 5000,
        clickCount: 3,
        errorCount: 1,
        segmentCount: 3,
        url: "https://shop.test/products",
        environment: "production",
        release: "2.14.0",
        browserName: "Chrome",
        browserVersion: "141.0.0",
        osName: "Mac OS",
        viewport: { width: 1440, height: 900 },
        user: {
          id: "user-1",
          name: "Anna Kovacs",
          email: "",
          avatar: "https://cdn.test/anna.png",
          url: "",
        },
      },
    ]);
  });

  it.each([
    { name: "sessions with errors", filter: { outcomes: ["errors"] }, expected: ["checkout"] },
    {
      name: "sessions without errors",
      filter: { outcomes: ["clean"] },
      expected: ["search", "pricing"],
    },
    { name: "an environment", filter: { environments: ["staging"] }, expected: ["pricing"] },
    { name: "a user name", filter: { query: "anna" }, expected: ["checkout"] },
    { name: "a page address", filter: { query: "/SEARCH" }, expected: ["search"] },
    { name: "a window before the sessions", filter: { to: at(-60) }, expected: [] },
  ])("should narrow the list to $name", async ({ expected, filter }) => {
    expect((await list(filter)).data.map((replay) => replay.sessionId)).toEqual([...expected]);
  });

  it("should describe one session with its segments in order and the errors raised in it", async () => {
    const replay = await findReplay({
      context,
      database,
      nowMs,
      projectIds: [projectId],
      sessionId: "checkout",
    });

    expect(replay).toMatchObject({ clickCount: 3, errorCount: 1, sessionId: "checkout" });
    expect(replay.segments).toEqual([
      { segment: 0, startedAt: at(0), endedAt: at(5), sizeBytes: 10 },
      { segment: 1, startedAt: at(5), endedAt: at(10), sizeBytes: 20 },
      { segment: 2, startedAt: at(10), endedAt: at(15), sizeBytes: 10 },
    ]);
    expect(replay.errors).toMatchObject([
      { groupId: null, id: "in-session", message: "card declined", projectId },
    ]);
    expect(replay.logs).toEqual([]);
  });

  it("should attach backend errors and logs that share a trace with the session", async () => {
    const replay = await findReplay({
      context,
      database,
      nowMs,
      projectIds: [projectId, apiProjectId],
      sessionId: "checkout",
    });

    expect(replay.errors.map((error) => [error.projectId, error.id])).toEqual([
      [apiProjectId, "backend"],
      [projectId, "in-session"],
    ]);
    expect(replay.logs.map((log) => [log.projectId, log.id, log.body])).toEqual([
      [apiProjectId, "backend-log", "charge failed"],
    ]);
  });

  it("should narrow the logs list to the traces of a session", async () => {
    const page = await listLogs({
      context,
      filter: { ...window, session: { id: "checkout", projectIds: [projectId] } },
      limit: 10,
      projectIds: [projectId, apiProjectId],
    });

    expect(page.data.map((log) => log.id)).toEqual(["backend-log"]);
  });

  it("should not find a session through a project it does not belong to", async () => {
    await expect(
      findReplay({
        context,
        database,
        nowMs,
        projectIds: ["another-project"],
        sessionId: "checkout",
      }),
    ).rejects.toMatchObject({ code: "REPLAY_NOT_FOUND" } satisfies Partial<TelemetryError>);
  });

  it("should find no sessions, segments or replay without projects", async () => {
    const page = await listReplays({ context, filter: window, limit: 10, nowMs, projectIds: [] });
    const segments = await readReplaySegments({
      context,
      from: 0,
      nowMs,
      projectIds: [],
      sessionId: "checkout",
      storage: { file: (key: string) => ({ bytes: () => Promise.resolve(Buffer.from(key)) }) },
      to: 2,
    });

    expect(page).toEqual({ data: [], nextCursor: null });
    expect(segments).toHaveLength(0);
    await expect(
      findReplay({ context, database, nowMs, projectIds: [], sessionId: "checkout" }),
    ).rejects.toMatchObject({ code: "REPLAY_NOT_FOUND" } satisfies Partial<TelemetryError>);
  });

  it("should hide a session from the list, the lookup and the segments once it is older than 30 days", async () => {
    const page = await listReplays({
      context,
      filter: { from: window.from, to: new Date(expiredAtMs).toISOString() },
      limit: 10,
      nowMs: expiredAtMs,
      projectIds: [projectId],
    });
    const segments = await readReplaySegments({
      context,
      from: 0,
      nowMs: expiredAtMs,
      projectIds: [projectId],
      sessionId: "checkout",
      storage: { file: (key: string) => ({ bytes: () => Promise.resolve(Buffer.from(key)) }) },
      to: 2,
    });

    expect(page.data).toEqual([]);
    expect(segments).toHaveLength(0);
    await expect(
      findReplay({
        context,
        database,
        nowMs: expiredAtMs,
        projectIds: [projectId],
        sessionId: "checkout",
      }),
    ).rejects.toMatchObject({ code: "REPLAY_NOT_FOUND" } satisfies Partial<TelemetryError>);
  });

  it("should refuse several segments that together outgrow a batch and still serve one alone", async () => {
    const sessionId = `large-${crypto.randomUUID()}`;
    const large = [0, 1].map((index) => {
      return serializeReplaySegment(
        segment({
          sessionId,
          segment: index,
          storageKey: `large/${index}`,
          sizeBytes: 3 * 1024 * 1024,
        }),
      );
    });
    await clickhouse.insert({
      table: "replay_segments",
      columns: Object.keys(large[0] ?? {}),
      values: large,
    });
    const read = (to: number) =>
      readReplaySegments({
        context,
        from: 0,
        nowMs,
        projectIds: [projectId],
        sessionId,
        storage: { file: (key: string) => ({ bytes: () => Promise.resolve(Buffer.from(key)) }) },
        to,
      });

    await expect(read(1)).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    } satisfies Partial<TelemetryError>);
    expect(Buffer.from(await read(0)).toString("latin1")).toBe("\u0000\u0000\u0000\u0007large/0");
  });

  it("should return the requested segments as length-prefixed payloads in order", async () => {
    const framed = await readReplaySegments({
      context,
      from: 1,
      nowMs,
      projectIds: [projectId],
      sessionId: "checkout",
      storage: { file: (key: string) => ({ bytes: () => Promise.resolve(Buffer.from(key)) }) },
      to: 2,
    });

    expect(Buffer.from(framed).toString("latin1")).toBe(
      "\u0000\u0000\u0000\u000Acheckout/1\u0000\u0000\u0000\u000Acheckout/2",
    );
  });
});
