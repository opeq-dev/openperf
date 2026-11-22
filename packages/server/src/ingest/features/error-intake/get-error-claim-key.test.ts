import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { getErrorClaimKey } from "./get-error-claim-key";

const buildError = (attributes: Record<string, string>, traceId: null | string) => ({
  attributes,
  fingerprint: "fingerprint",
  traceId,
});

describe("getErrorClaimKey", () => {
  it("should key an error by its id when the SDK sent one", () => {
    expect(
      getErrorClaimKey({
        projectId: "p1",
        error: buildError({ [OPENPERF_ATTR.errorId]: "e1" }, "trace"),
      }),
    ).toBe("ingest:error:p1:id:e1");
  });

  it("should key an error by its trace and fingerprint when it has no id", () => {
    expect(getErrorClaimKey({ projectId: "p1", error: buildError({}, "trace") })).toBe(
      "ingest:error:p1:trace:trace:fingerprint",
    );
  });

  it("should leave an error without an id or a trace unkeyed", () => {
    expect(getErrorClaimKey({ projectId: "p1", error: buildError({}, null) })).toBeNull();
  });
});
