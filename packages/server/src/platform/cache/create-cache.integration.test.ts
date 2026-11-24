import { describe, expect, it } from "bun:test";

import { TEST_REDIS_URL } from "../../testing";
import type { Cache } from "./cache";
import { createCache } from "./create-cache";

const namespace = `cache-${crypto.randomUUID()}`;

const connect = async () => {
  const cache = createCache({ namespace, redis: { url: TEST_REDIS_URL } });

  for (let attempt = 0; attempt < 100 && !(await cache.readVersions(["ready"])); attempt += 1) {
    await Bun.sleep(5);
  }

  return cache;
};

const readVersion = async (cache: Cache) => (await cache.readVersions(["release"]))?.[0];

describe("createCache", () => {
  it("should share versions between caches through Redis", async () => {
    const [writer, reader] = [await connect(), await connect()];

    await writer.bumpVersions(["release"]);

    expect(await readVersion(reader)).toBeTruthy();
    expect(await readVersion(reader)).toBe(await readVersion(writer));
    writer.disconnect();
    reader.disconnect();
  });

  it("should stop reaching Redis once disconnected", async () => {
    const cache = await connect();

    cache.disconnect();

    expect(await readVersion(cache)).toBeUndefined();
  });
});
