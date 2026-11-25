import { afterEach, describe, expect, it, vi } from "bun:test";

import { createHealthz } from "./create-healthz";
import type { HealthChecks } from "./types";

const stats = { pending: 3, retry: 0, dead: 0, inFlight: 1 };

const createChecks = () =>
  ({
    clickhouse: { ping: vi.fn<HealthChecks["clickhouse"]["ping"]>(() => Promise.resolve()) },
    postgres: vi.fn<HealthChecks["postgres"]>(() => Promise.resolve([])),
    redis: { send: vi.fn<HealthChecks["redis"]["send"]>(() => Promise.resolve("PONG")) },
  }) satisfies HealthChecks;

const ask = (healthz: ReturnType<typeof createHealthz>) =>
  healthz(new Request("http://localhost/healthz"), { requestIP: () => null });

afterEach(() => vi.useRealTimers());

describe("createHealthz", () => {
  it("should answer not ready when the check itself fails", async () => {
    const response = await ask(
      createHealthz({
        checks: createChecks(),
        isRunning: () => {
          throw new Error("state unreadable");
        },
      }),
    );

    expect(response.status).toBe(503);
  });

  it("should report ok with details when every dependency answers and the process runs", async () => {
    const response = await ask(
      createHealthz({
        checks: createChecks(),
        details: { queues: () => Promise.resolve(stats) },
        isRunning: () => true,
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: "ok",
      clickhouse: true,
      postgres: true,
      redis: true,
      running: true,
      queues: stats,
    });
  });

  it.each([
    {
      dependency: "clickhouse",
      fail: (checks: ReturnType<typeof createChecks>) =>
        checks.clickhouse.ping.mockRejectedValue(new Error("offline")),
    },
    {
      dependency: "postgres",
      fail: (checks: ReturnType<typeof createChecks>) =>
        checks.postgres.mockImplementation(() => Promise.reject(new Error("offline"))),
    },
    {
      dependency: "redis",
      fail: (checks: ReturnType<typeof createChecks>) =>
        checks.redis.send.mockRejectedValue(new Error("offline")),
    },
  ])("should report starting when $dependency fails", async ({ dependency, fail }) => {
    const checks = createChecks();
    fail(checks);
    const response = await ask(createHealthz({ checks }));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ status: "starting", [dependency]: false });
  });

  it("should stay ready when a dependency outside the required list fails", async () => {
    const checks = createChecks();
    checks.clickhouse.ping.mockRejectedValue(new Error("offline"));
    const response = await ask(createHealthz({ checks, required: ["postgres", "redis"] }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok", clickhouse: false });
  });

  it("should leave dependencies without a check out of the report", async () => {
    const { postgres } = createChecks();
    const response = await ask(createHealthz({ checks: { postgres } }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", postgres: true });
  });

  it("should report the release version when one is set", async () => {
    const { postgres } = createChecks();
    const response = await ask(createHealthz({ checks: { postgres }, version: "0.1.0" }));
    expect(await response.json()).toEqual({ status: "ok", version: "0.1.0", postgres: true });
  });

  it("should report starting until the process runs", async () => {
    const response = await ask(createHealthz({ checks: createChecks(), isRunning: () => false }));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ status: "starting", running: false });
  });

  it("should report a failed detail read as null without failing readiness", async () => {
    const response = await ask(
      createHealthz({
        checks: createChecks(),
        details: { queues: () => Promise.reject(new Error("stats failed")) },
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ queues: null });
  });

  it("should answer a caller that is not trusted with the status alone", async () => {
    const checks = createChecks();
    checks.redis.send.mockRejectedValue(new Error("offline"));
    const response = await ask(
      createHealthz({
        checks,
        details: { queues: () => Promise.resolve(stats) },
        isTrusted: () => false,
      }),
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: "starting" });
  });

  it("should answer a trusted caller in full from the same cached check", async () => {
    const checks = createChecks();
    const trusted = { value: false };
    const getHealth = createHealthz({
      checks,
      details: { queues: () => Promise.resolve(stats) },
      isTrusted: () => trusted.value,
      cacheMs: 2000,
    });
    expect(await (await ask(getHealth)).json()).toEqual({ status: "ok" });
    trusted.value = true;
    expect(await (await ask(getHealth)).json()).toMatchObject({ status: "ok", queues: stats });
    expect(checks.redis.send).toHaveBeenCalledTimes(1);
  });

  it("should share pending checks and return independently readable responses", async () => {
    const checks = createChecks();
    const getHealth = createHealthz({ checks, cacheMs: 2000 });
    const responses = await Promise.all([ask(getHealth), ask(getHealth), ask(getHealth)]);
    expect(await Promise.all(responses.map((response) => response.json()))).toEqual([
      expect.objectContaining({ status: "ok" }),
      expect.objectContaining({ status: "ok" }),
      expect.objectContaining({ status: "ok" }),
    ]);
    expect(checks.redis.send).toHaveBeenCalledTimes(1);
  });

  it("should start the cache lifetime after a stalled check completes", async () => {
    vi.useFakeTimers();
    const checks = createChecks();
    checks.redis.send.mockReturnValueOnce(new Promise(() => {}));
    const getHealth = createHealthz({ checks, cacheMs: 2000 });
    const first = ask(getHealth);
    vi.advanceTimersByTime(1999);
    await Promise.resolve();
    const second = ask(getHealth);
    expect(checks.redis.send).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    await Promise.resolve();
    expect((await first).status).toBe(503);
    expect((await second).status).toBe(503);
    vi.advanceTimersByTime(1999);
    await Promise.resolve();
    expect((await ask(getHealth)).status).toBe(503);
    expect(checks.redis.send).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    await Promise.resolve();
    expect((await ask(getHealth)).status).toBe(200);
    expect(checks.redis.send).toHaveBeenCalledTimes(2);
  });
});
