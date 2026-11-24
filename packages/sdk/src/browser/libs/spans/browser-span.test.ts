import { describe, expect, it, vi } from "bun:test";

import type { SpanRecord } from "../../types";
import { getNowMs } from "../time";
import { BrowserSpan } from "./browser-span";

describe("BrowserSpan", () => {
  it("should send a span once when it ends again", () => {
    const onEnd = vi.fn<(record: SpanRecord) => void>();
    const span = new BrowserSpan({
      attributes: {},
      kind: "internal",
      name: "hydrate",
      onEnd,
      parent: undefined,
      sampleRate: 1,
      startTimeMs: getNowMs(),
    });

    span.end();
    span.end();

    expect(onEnd).toHaveBeenCalledOnce();
  });
});
