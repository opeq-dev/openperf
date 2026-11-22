import type { ErrorGroupStatus } from "@openperf/shared";
import { describe, expect, it, vi } from "vite-plus/test";

import { type FoldErrorGroups, getGroupKey } from "../../../errors";
import { buildTestErrorGroup } from "../../../errors/libs/testing";
import { buildTestErrorEvent } from "../../../testing";
import { buildTestSourceMap } from "../../libs/testing";
import { SourceMapResolver } from "../source-map";
import { processErrorIntake } from "./process-error-intake";

const sourceMap = buildTestSourceMap([
  {
    generated: { line: 1, column: 100 },
    original: { line: 12, column: 4 },
    source: "webpack://app/./src/cart.ts",
    name: "total",
  },
]);

const resolver = new SourceMapResolver({
  hasSourceMaps: (projectId) => Promise.resolve(projectId === "p1"),
  findSourceMaps: () => Promise.resolve([{ file: "~/assets/app.js", storageKey: "key" }]),
  readSourceMap: () => Promise.resolve(sourceMap),
  maxBytes: 1_000_000,
});

const foldWith = (statuses: Record<string, ErrorGroupStatus> = {}) =>
  vi.fn<FoldErrorGroups>((observations) =>
    Promise.resolve(
      new Map(
        observations.map((observation) => {
          const key = getGroupKey(observation.projectId, observation.fingerprint);
          return [key, buildTestErrorGroup(observation, statuses[key] ?? "unresolved")] as const;
        }),
      ),
    ),
  );

describe("processErrorIntake", () => {
  it("should symbolicate errors of each project before grouping them", async () => {
    const fold = foldWith();
    const prepared = await processErrorIntake({
      rows: [buildTestErrorEvent(), buildTestErrorEvent({ id: "e2", projectId: "p2" })],
      resolver,
      signal: new AbortController().signal,
      timeoutMs: 1000,
      fold,
    });
    expect(prepared.map((item) => item.table)).toEqual(["error_groups", "error_events"]);
    expect(prepared[1]?.rows).toMatchObject([
      { id: "e1", project_id: "p1", culprit: "a (src/cart.ts)" },
      { id: "e2", project_id: "p2", culprit: "a (https://app.test/assets/app.js)" },
    ]);
    expect(fold.mock.calls[0]?.[0]).toMatchObject([
      { projectId: "p1", culprit: "a (src/cart.ts)" },
      { projectId: "p2", fingerprint: "minified" },
    ]);
  });

  it("should drop errors whose group is ignored while still emitting its registry row", async () => {
    const prepared = await processErrorIntake({
      rows: [
        buildTestErrorEvent({ projectId: "p2" }),
        buildTestErrorEvent({ id: "e2", projectId: "p3" }),
      ],
      resolver,
      signal: new AbortController().signal,
      timeoutMs: 1000,
      fold: foldWith({ [getGroupKey("p2", "minified")]: "ignored" }),
    });
    expect(prepared[1]?.rows).toMatchObject([{ id: "e2", project_id: "p3" }]);
    expect(prepared[0]).toMatchObject({
      table: "error_groups",
      rows: [
        { project_id: "p2", fingerprint: "minified", status: "ignored", handled: "unhandled" },
        { project_id: "p3", fingerprint: "minified", status: "unresolved" },
      ],
    });
  });

  it("should drop errors that have no group", async () => {
    const prepared = await processErrorIntake({
      rows: [
        buildTestErrorEvent({ projectId: "p2" }),
        buildTestErrorEvent({ id: "e2", projectId: "p3" }),
      ],
      resolver: null,
      signal: new AbortController().signal,
      timeoutMs: 1000,
      fold: (observations) =>
        foldWith()(observations.filter((observation) => observation.projectId !== "p2")),
    });
    expect(prepared[1]?.rows).toMatchObject([{ id: "e2", project_id: "p3" }]);
  });

  it("should skip rows that are not error events", async () => {
    const prepared = await processErrorIntake({
      rows: [{ id: "broken" }, buildTestErrorEvent({ projectId: "p2" })],
      resolver: null,
      signal: new AbortController().signal,
      timeoutMs: 1000,
      fold: foldWith(),
    });
    expect(prepared[1]?.rows).toMatchObject([{ id: "e1", project_id: "p2" }]);
  });

  it("should stop before grouping once its time is up", async () => {
    const fold = foldWith();
    await expect(
      processErrorIntake({
        rows: [buildTestErrorEvent()],
        resolver: null,
        signal: AbortSignal.abort(new Error("timed out")),
        timeoutMs: 1000,
        fold,
      }),
    ).rejects.toThrow("timed out");
    expect(fold).not.toHaveBeenCalled();
  });
});
