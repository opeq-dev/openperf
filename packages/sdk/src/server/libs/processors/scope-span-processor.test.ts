import { describe, expect, it } from "bun:test";

import { ScopeStore } from "../scope";
import { ScopeSpanProcessor } from "./scope-span-processor";

describe("ScopeSpanProcessor", () => {
  it("should resolve forceFlush and shutdown cleanly", async () => {
    const processor = new ScopeSpanProcessor(new ScopeStore());

    await expect(processor.forceFlush()).resolves.toBeUndefined();
    await expect(processor.shutdown()).resolves.toBeUndefined();
  });
});
