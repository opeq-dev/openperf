import { describe, expect, it } from "vite-plus/test";

import { decodeEntry } from "./decode-entry";
import { encodeEntry } from "./encode-entry";

describe("decodeEntry", () => {
  it("should read back an encoded entry with its uncompressed size", async () => {
    const { bytes, size } = await encodeEntry({ value: [{ n: 1 }], expiresAt: 42 });
    await expect(decodeEntry(bytes)).resolves.toEqual({ value: [{ n: 1 }], expiresAt: 42, size });
  });

  it.each([
    { name: "bytes that are not compressed", bytes: new TextEncoder().encode('{"expiresAt":1}') },
    { name: "random bytes", bytes: new Uint8Array([40, 181, 47, 253, 1, 2, 3]) },
  ])("should treat $name as missing", async ({ bytes }) => {
    await expect(decodeEntry(bytes)).resolves.toBeUndefined();
  });

  it("should treat an entry without an expiry as missing", async () => {
    const { bytes } = await encodeEntry({ value: 1, expiresAt: Number.NaN });
    await expect(decodeEntry(bytes)).resolves.toBeUndefined();
  });
});
