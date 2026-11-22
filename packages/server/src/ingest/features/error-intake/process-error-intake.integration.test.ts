import { eq } from "drizzle-orm";
import { omit } from "radashi";
import { afterAll, describe, expect, it } from "vite-plus/test";

import type { IssueSignal } from "../../../errors";
import { observeErrorGroups, ThrottledGroupFold } from "../../../errors";
import type { ErrorEvent } from "../../../otlp";
import { errorGroup } from "../../../platform/postgres";
import {
  buildTestErrorEvent,
  createTestClickhouse,
  createTestDatabase,
  createTestRedis,
  insertTestProject,
} from "../../../testing";
import { ingestEnvSchema } from "../../config";
import { createDrainer, IngestPipeline } from "../queue";
import { ERROR_INTAKE_TABLE } from "./constants";
import { processErrorIntake } from "./process-error-intake";

const { client, database } = createTestDatabase();
const redis = createTestRedis();
const clickhouse = createTestClickhouse();
const published: IssueSignal[] = [];

const config = ingestEnvSchema.parse({});
const pipeline = new IngestPipeline({ connection: clickhouse, redis, config });
const intake = pipeline.registerUndrained(
  ERROR_INTAKE_TABLE,
  (error: Record<string, unknown>) => error,
);
const drainer = createDrainer({
  connection: clickhouse,
  redis,
  config,
  tables: [ERROR_INTAKE_TABLE],
  prepare: (rows, signal) =>
    processErrorIntake({
      rows,
      signal,
      resolver: null,
      timeoutMs: 1000,
      fold: (observations) =>
        new ThrottledGroupFold({
          flushMs: 0,
          fold: (pending) =>
            observeErrorGroups({
              database,
              observations: pending,
              publishSignals: (_, signals) => {
                published.push(...signals);
                return Promise.resolve();
              },
            }),
        }).fold(observations),
    }),
});

afterAll(async () => {
  redis.close();
  await Promise.all([client.close(), clickhouse.close()]);
});

const buildError = (projectId: string, overrides: Partial<ErrorEvent> = {}) =>
  buildTestErrorEvent({
    id: crypto.randomUUID(),
    projectId,
    fingerprint: "cart-undefined",
    timestamp: new Date().toISOString(),
    ...overrides,
  });

const drain = async (rows: Record<string, unknown>[]) => {
  await pipeline.append({ projectId: crypto.randomUUID(), batches: [intake.batch(rows)] });

  while (await drainer.drainOnce()) {
    await Bun.sleep(0);
  }
};

describe("processErrorIntake", () => {
  it("should group queued errors, store their events and announce new issues", async () => {
    const projectId = await insertTestProject(database);
    await drain([
      buildError(projectId),
      buildError(projectId),
      buildError(projectId, { fingerprint: "checkout-timeout", type: "TimeoutError" }),
    ]);
    const groups = await database
      .select()
      .from(errorGroup)
      .where(eq(errorGroup.projectId, projectId))
      .orderBy(errorGroup.fingerprint);
    expect(groups.map((group) => `${group.fingerprint}:${group.status}`)).toEqual([
      "cart-undefined:unresolved",
      "checkout-timeout:unresolved",
    ]);
    expect(
      await clickhouse.read(
        "SELECT toString(count()) AS count FROM error_events WHERE project_id = {projectId:String}",
        { projectId },
      ),
    ).toEqual([{ count: "3" }]);
    expect(
      published
        .filter((signal) => signal.projectId === projectId)
        .map((signal) => `${signal.kind}:${signal.fingerprint}`)
        .toSorted(),
    ).toEqual(["new:cart-undefined", "new:checkout-timeout"]);
    expect(
      await clickhouse.read(
        "SELECT fingerprint FROM error_groups FINAL WHERE project_id = {projectId:String} ORDER BY fingerprint",
        { projectId },
      ),
    ).toEqual([{ fingerprint: "cart-undefined" }, { fingerprint: "checkout-timeout" }]);
  });

  it("should store breadcrumbs, also for errors queued before breadcrumbs existed", async () => {
    const projectId = await insertTestProject(database);
    const breadcrumbs = [
      {
        timestamp: "2026-09-01T09:59:58.000Z",
        category: "ui.click",
        message: "button#pay",
        level: "info" as const,
        data: {},
      },
    ];
    await drain([
      buildError(projectId, { breadcrumbs }),
      omit(buildError(projectId, { fingerprint: "queued-earlier" }), ["breadcrumbs"]),
    ]);
    expect(
      await clickhouse.read(
        "SELECT fingerprint, breadcrumbs FROM error_events WHERE project_id = {projectId:String} ORDER BY fingerprint",
        { projectId },
      ),
    ).toEqual([
      { fingerprint: "cart-undefined", breadcrumbs: JSON.stringify(breadcrumbs) },
      { fingerprint: "queued-earlier", breadcrumbs: "" },
    ]);
  });
});
