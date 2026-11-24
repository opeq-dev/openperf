import { describe, expect, it, mock } from "bun:test";

import { REPLAY_INGEST_PATH } from "@openperf/shared/replays";

import { createTestClient, readReplaySegment, registerDom } from "../testing";
import type { RecordFunction, RecordOptions } from "./types";

registerDom();

const record: RecordFunction = Object.assign(
  ({ emit }: RecordOptions) => {
    emit({ data: { href: "https://app.test/checkout" }, timestamp: Date.now(), type: 4 });
    emit({ data: {}, timestamp: Date.now(), type: 2 });
    return undefined;
  },
  { takeFullSnapshot: () => undefined },
);

await mock.module("@rrweb/record", () => ({ record }));

const { startReplay } = await import("./start-replay");

describe("startReplay", () => {
  it("should record the breadcrumbs and errors of the client into the replay of the session", async () => {
    const { client, requests } = createTestClient();
    startReplay({
      client,
      options: {},
      session: {
        id: "a".repeat(32),
        mode: "session",
        seenAtMs: Date.now(),
        segment: 0,
        startedAtMs: Date.now(),
      },
    });
    await Bun.sleep(0);

    client.addBreadcrumb({ category: "ui.click", message: "Pay" });
    client.captureException(new Error("card declined"), { handled: true });
    await client.flush();

    const segment = await readReplaySegment(
      requests.find((request) => request.url.endsWith(REPLAY_INGEST_PATH)),
    );

    expect(segment.header).toMatchObject({
      environment: "test",
      errors: 1,
      release: "1.2.0",
      url: "https://app.test/checkout",
    });
    expect(segment.events).toMatchObject([
      { type: 4 },
      { type: 2 },
      {
        data: {
          payload: { category: "ui.click", data: {}, level: "info", message: "Pay" },
          tag: "breadcrumb",
        },
      },
      { data: { payload: { message: "card declined", type: "Error" }, tag: "error" } },
    ]);
  });
});
