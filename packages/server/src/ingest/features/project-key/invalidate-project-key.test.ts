import { describe, expect, it, vi } from "bun:test";

import { createCache } from "../../../platform/cache";
import { createProjectKeyResolver } from "./create-project-key-resolver";
import { invalidateProjectKey } from "./invalidate-project-key";

describe("invalidateProjectKey", () => {
  it("should make the next resolution of the key look it up again", async () => {
    const cache = createCache({ namespace: "test" });
    const lookup = vi.fn(() => Promise.resolve(null));
    const resolve = createProjectKeyResolver({ cache, lookup, ttlMs: 30_000, missingTtlMs: 5000 });

    await resolve("opf_key");
    await invalidateProjectKey(cache, "opf_key");
    await resolve("opf_key");

    expect(lookup).toHaveBeenCalledTimes(2);
  });
});
