import { describe, expect, it } from "vite-plus/test";

import { createSpanFixture } from "./createSpanFixture";
import { getSelfTime } from "./getSelfTime";

const at = (ms: number) => new Date(Date.parse("2026-09-25T00:00:00.000Z") + ms).toISOString();

describe("getSelfTime", () => {
  it("should subtract the time covered by children once even when they overlap", () => {
    const span = createSpanFixture({ spanId: "root", endTime: at(1000) });

    expect(
      getSelfTime({
        span,
        spans: [
          span,
          createSpanFixture({ parentSpanId: "root", startTime: at(100), endTime: at(400) }),
          createSpanFixture({ parentSpanId: "root", startTime: at(300), endTime: at(500) }),
        ],
      }),
    ).toBe(600);
  });

  it("should return the whole duration for a leaf span", () => {
    const span = createSpanFixture();

    expect(getSelfTime({ span, spans: [span] })).toBe(1000);
  });
});
