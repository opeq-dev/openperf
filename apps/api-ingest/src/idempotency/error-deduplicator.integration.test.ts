import { RedisClient } from "bun";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { buildNormalizedError } from "../testing/build-normalized-error";
import { TEST_INGEST_REDIS_URL } from "../testing/constants";
import { ErrorDeduplicator } from "./error-deduplicator";

const redis = new RedisClient(TEST_INGEST_REDIS_URL);

afterAll(() => redis.close());

describe("ErrorDeduplicator", () => {
  it("should let one of two concurrent copies through for the length of the window", async () => {
    const deduplicator = new ErrorDeduplicator({ redis, windowMs: 60_000 });
    const projectId = crypto.randomUUID();
    const claims = await Promise.all(
      [buildNormalizedError({ errorId: "e1" }), buildNormalizedError({ errorId: "e1" })].map(
        (error) => deduplicator.claim({ errors: [error], projectId }),
      ),
    );
    expect(claims.map((claim) => claim.errors.length).toSorted((a, b) => a - b)).toEqual([0, 1]);
    const [key = ""] = claims.flatMap((claim) => claim.keys);
    expect(Number(await redis.send("PTTL", [key]))).toBeGreaterThan(59_000);
  });
});
