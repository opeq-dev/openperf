import { describe, expect, it, vi } from "bun:test";

import { inboundFilters } from "@openperf/shared";

import { createCache } from "../../../platform/cache";
import { createProjectKeyResolver } from "./create-project-key-resolver";
import type { ProjectKeyResolution } from "./project-key-resolution";

const resolution = {
  projectId: "p1",
  allowedOrigins: ["https://shop.example"],
  filteredQueryParams: null,
  inboundFilters: [...inboundFilters],
};

const setup = (resolved: null | ProjectKeyResolution) => {
  const lookup = vi.fn<() => Promise<null | ProjectKeyResolution>>(() => Promise.resolve(resolved));
  return {
    lookup,
    resolve: createProjectKeyResolver({
      cache: createCache({ namespace: "test" }),
      lookup,
      ttlMs: 30_000,
      missingTtlMs: 5000,
    }),
  };
};

describe("createProjectKeyResolver", () => {
  it("should look a key up once and serve the cache after", async () => {
    const { lookup, resolve } = setup(resolution);
    await expect(resolve("opf_known")).resolves.toEqual(resolution);
    await expect(resolve("opf_known")).resolves.toEqual(resolution);
    expect(lookup).toHaveBeenCalledOnce();
  });

  it("should remember an unknown key as unknown", async () => {
    const { lookup, resolve } = setup(null);
    await expect(resolve("opf_unknown")).resolves.toBeNull();
    await expect(resolve("opf_unknown")).resolves.toBeNull();
    expect(lookup).toHaveBeenCalledOnce();
  });

  it("should skip the lookup for an empty key", async () => {
    const { lookup, resolve } = setup(resolution);
    await expect(resolve("")).resolves.toBeNull();
    expect(lookup).not.toHaveBeenCalled();
  });

  it.each(["bad", "a".repeat(65), "opf_has space", "opf_bad/key"])(
    "should skip the lookup for a malformed key %p",
    async (key) => {
      const { lookup, resolve } = setup(resolution);
      await expect(resolve(key)).resolves.toBeNull();
      expect(lookup).not.toHaveBeenCalled();
    },
  );
});
