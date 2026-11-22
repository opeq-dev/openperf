import { describe, expect, it } from "vite-plus/test";

import { buildTestErrorObservation } from "../../libs/testing";
import { mergeObservations } from "./merge-observations";

describe("mergeObservations", () => {
  it("should keep the oldest observation and the latest timestamp of a group", () => {
    const [group] = mergeObservations([
      buildTestErrorObservation({ timestamp: "2026-09-12T00:00:05.000Z", message: "middle" }),
      buildTestErrorObservation({ timestamp: "2026-09-12T00:00:01.000Z", message: "oldest" }),
      buildTestErrorObservation({ timestamp: "2026-09-12T00:00:09.000Z", message: "newest" }),
    ]);
    expect(group?.oldest.message).toBe("oldest");
    expect(group?.lastSeen).toBe("2026-09-12T00:00:09.000Z");
  });

  it("should collect every environment a group was seen in", () => {
    const [group] = mergeObservations([
      buildTestErrorObservation({ environment: "prod" }),
      buildTestErrorObservation({ environment: "staging" }),
      buildTestErrorObservation({ environment: "prod" }),
    ]);
    expect([...(group?.environments ?? [])]).toEqual(["prod", "staging"]);
  });

  it("should keep the same fingerprint in different projects apart", () => {
    expect(
      mergeObservations([
        buildTestErrorObservation({ projectId: "p1" }),
        buildTestErrorObservation({ projectId: "p2" }),
      ]).map((group) => group.key),
    ).toEqual(["p1:f1", "p2:f1"]);
  });

  it("should order groups by key so concurrent writers lock rows in the same order", () => {
    expect(
      mergeObservations([
        buildTestErrorObservation({ fingerprint: "c" }),
        buildTestErrorObservation({ fingerprint: "a" }),
        buildTestErrorObservation({ fingerprint: "b" }),
      ]).map((group) => group.key),
    ).toEqual(["p1:a", "p1:b", "p1:c"]);
  });
});
