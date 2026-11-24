import { afterAll, beforeEach, describe, expect, it, vi } from "bun:test";

import type { ErrorGroupStatus } from "@openperf/shared";
import { and, eq } from "drizzle-orm";

import { errorGroup, project } from "../../../platform/postgres";
import { createTestDatabase, insertTestProject } from "../../../testing";
import { buildTestErrorObservation } from "../../libs/testing";
import type { PublishIssueSignals } from "../../types";
import { getGroupKey } from "./get-group-key";
import { observeErrorGroups } from "./observe-error-groups";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const state = { projectId: "" };

beforeEach(async () => {
  state.projectId = await insertTestProject(database);
});

const observe = (overrides: Parameters<typeof buildTestErrorObservation>[0] = {}) =>
  buildTestErrorObservation({ projectId: state.projectId, ...overrides });

const setStatus = (status: ErrorGroupStatus) =>
  database
    .update(errorGroup)
    .set({ status, statusChangedAt: new Date("2026-09-12T01:00:00.000Z") })
    .where(and(eq(errorGroup.projectId, state.projectId), eq(errorGroup.fingerprint, "f1")));

const reobserveAfter = async (status: ErrorGroupStatus, timestamp: string) => {
  await observeErrorGroups({ database, observations: [observe()] });
  await setStatus(status);
  const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());

  const groups = await observeErrorGroups({
    database,
    publishSignals,
    observations: [observe({ timestamp })],
  });

  return { group: groups.get(getGroupKey(state.projectId, "f1")), publishSignals };
};

describe("observeErrorGroups", () => {
  it("should create a group from the oldest observation and announce it as new", async () => {
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());
    const groups = await observeErrorGroups({
      database,
      publishSignals,
      observations: [
        observe({ timestamp: "2026-09-12T00:00:05.000Z", environment: "staging", message: "late" }),
        observe({ timestamp: "2026-09-12T00:00:01.000Z", message: "early" }),
      ],
    });
    const group = groups.get(getGroupKey(state.projectId, "f1"));
    expect(group).toMatchObject({
      status: "unresolved",
      message: "early",
      firstSeenAt: new Date("2026-09-12T00:00:01.000Z"),
    });
    expect(publishSignals.mock.calls[0]?.[1]).toEqual([
      {
        kind: "new",
        projectId: state.projectId,
        groupId: group?.id ?? "",
        fingerprint: "f1",
        environments: ["staging", "prod"],
        changedAt: group?.statusChangedAt.toISOString() ?? "",
      },
    ]);
  });

  it("should return a known group without announcing it again", async () => {
    await observeErrorGroups({ database, observations: [observe()] });
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());
    const groups = await observeErrorGroups({
      database,
      publishSignals,
      observations: [observe()],
    });
    expect(groups.get(getGroupKey(state.projectId, "f1"))?.status).toBe("unresolved");
    expect(publishSignals).not.toHaveBeenCalled();
  });

  it("should regress a resolved group seen after it was resolved", async () => {
    const { group, publishSignals } = await reobserveAfter("resolved", "2026-09-12T02:00:00.000Z");
    expect(group).toMatchObject({ status: "regressed", revision: 2 });
    expect(publishSignals.mock.calls[0]?.[1]).toMatchObject([{ kind: "regressed" }]);
  });

  it("should keep a group resolved when the observation predates the resolution", async () => {
    const { group, publishSignals } = await reobserveAfter("resolved", "2026-09-12T00:30:00.000Z");
    expect(group?.status).toBe("resolved");
    expect(publishSignals).not.toHaveBeenCalled();
  });

  it("should leave an ignored group ignored", async () => {
    const { group, publishSignals } = await reobserveAfter("ignored", "2026-09-12T02:00:00.000Z");
    expect(group?.status).toBe("ignored");
    expect(publishSignals).not.toHaveBeenCalled();
  });

  it("should announce a group only once when writers race to create it", async () => {
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        observeErrorGroups({
          database,
          publishSignals,
          observations: [observe({ fingerprint: "a" }), observe({ fingerprint: "b" })],
        }),
      ),
    );
    const signals = publishSignals.mock.calls.flatMap(([, batch]) => batch);
    expect(signals.map((signal) => signal.fingerprint).toSorted()).toEqual(["a", "b"]);
    expect(
      new Set(results.map((groups) => groups.get(getGroupKey(state.projectId, "a"))?.id)).size,
    ).toBe(1);
  });

  it("should regress a group only once when writers race to observe it", async () => {
    await observeErrorGroups({ database, observations: [observe()] });
    await setStatus("resolved");
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());
    await Promise.all(
      Array.from({ length: 5 }, () =>
        observeErrorGroups({
          database,
          publishSignals,
          observations: [observe({ timestamp: "2026-09-12T02:00:00.000Z" })],
        }),
      ),
    );
    expect(publishSignals.mock.calls.flatMap(([, batch]) => batch)).toHaveLength(1);
  });

  it("should skip observations of a deleted project and fold the rest", async () => {
    const deletedId = await insertTestProject(database);
    await observeErrorGroups({
      database,
      observations: [observe({ projectId: deletedId })],
    });
    await database.delete(project).where(eq(project.id, deletedId));
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());
    const groups = await observeErrorGroups({
      database,
      publishSignals,
      observations: [observe({ projectId: deletedId }), observe()],
    });
    expect([...groups.keys()]).toEqual([getGroupKey(state.projectId, "f1")]);
    expect(publishSignals.mock.calls[0]?.[1]).toMatchObject([{ projectId: state.projectId }]);
  });

  it.each([
    { name: "no observations", observations: () => [] },
    {
      name: "only deleted projects",
      observations: () => [observe({ projectId: crypto.randomUUID() })],
    },
  ])("should fold nothing for $name", async ({ observations }) => {
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());

    expect(
      await observeErrorGroups({ database, publishSignals, observations: observations() }),
    ).toEqual(new Map());
    expect(publishSignals).not.toHaveBeenCalled();
  });

  it("should roll the new group back when publishing its signal fails", async () => {
    await expect(
      observeErrorGroups({
        database,
        publishSignals: () => Promise.reject(new Error("queue down")),
        observations: [observe()],
      }),
    ).rejects.toThrow("queue down");
    expect(
      await database.select().from(errorGroup).where(eq(errorGroup.projectId, state.projectId)),
    ).toEqual([]);
  });

  it("should return new, regressed and unchanged groups but announce only the changed ones", async () => {
    await observeErrorGroups({
      database,
      observations: [observe({ fingerprint: "regressed" }), observe({ fingerprint: "unchanged" })],
    });
    await database
      .update(errorGroup)
      .set({ status: "resolved", statusChangedAt: new Date("2026-09-12T01:00:00.000Z") })
      .where(
        and(eq(errorGroup.projectId, state.projectId), eq(errorGroup.fingerprint, "regressed")),
      );
    const publishSignals = vi.fn<PublishIssueSignals>(() => Promise.resolve());

    const groups = await observeErrorGroups({
      database,
      publishSignals,
      observations: [
        observe({ fingerprint: "new", environment: "staging" }),
        observe({ fingerprint: "regressed", timestamp: "2026-09-12T02:00:00.000Z" }),
        observe({ fingerprint: "unchanged" }),
      ],
    });

    const statusOf = (fingerprint: string) =>
      groups.get(getGroupKey(state.projectId, fingerprint))?.status;
    expect(["new", "regressed", "unchanged"].map((fingerprint) => statusOf(fingerprint))).toEqual([
      "unresolved",
      "regressed",
      "unresolved",
    ]);
    expect(publishSignals.mock.calls[0]?.[1]).toEqual(
      (["new", "regressed"] as const).map((fingerprint) => {
        const group = groups.get(getGroupKey(state.projectId, fingerprint));
        return {
          kind: fingerprint,
          projectId: state.projectId,
          groupId: group?.id ?? "",
          fingerprint,
          environments: [fingerprint === "new" ? "staging" : "prod"],
          changedAt: group?.statusChangedAt.toISOString() ?? "",
        };
      }),
    );
  });
});
