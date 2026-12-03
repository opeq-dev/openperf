import { describe, expect, it } from "bun:test";

import { BINARY_ASSET, CHECKSUMS_ASSET } from "../../constants";
import { pickRelease } from "./pick-release";

const toAssets = (names: string[]) => {
  return names.map((name) => ({ name, browser_download_url: `https://example.test/${name}` }));
};

const toRelease = (tag: string, names = [BINARY_ASSET, CHECKSUMS_ASSET]) => {
  return { tag_name: tag, draft: false, prerelease: false, assets: toAssets(names) };
};

describe("pickRelease", () => {
  it("should pick the newest stack release that carries the binary and its checksums", () => {
    expect(
      pickRelease([
        toRelease("sdk-v0.4.0"),
        { ...toRelease("v0.4.0-rc.1"), prerelease: true },
        { ...toRelease("v0.3.1"), draft: true },
        toRelease("v0.3.0", ["openperf-0.3.0.tar.gz"]),
        toRelease("v0.2.0"),
        toRelease("v0.1.0"),
      ]),
    ).toEqual({
      version: "0.2.0",
      binaryUrl: `https://example.test/${BINARY_ASSET}`,
      checksumsUrl: `https://example.test/${CHECKSUMS_ASSET}`,
    });
  });

  it("should pick nothing when no release carries the binary", () => {
    expect(pickRelease([toRelease("sdk-v0.4.0"), toRelease("v0.3.0", [])])).toBeUndefined();
  });
});
