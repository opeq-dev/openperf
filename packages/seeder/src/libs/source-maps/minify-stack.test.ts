import { SourceMapResolver, symbolicateErrors } from "@openperf/server/ingest";
import { ATTR_SERVICE_VERSION } from "@openperf/shared/attributes";
import { parseJavaScriptStackTrace } from "@openperf/stacktrace/javascript";
import { describe, expect, it } from "vite-plus/test";

import { buildSeedFixture, normalizeSeedFixture } from "../testing";
import { buildSourceMap } from "./build-source-map";
import { getBundlePath } from "./get-bundle-path";
import { minifyStack } from "./minify-stack";

const { scenario } = buildSeedFixture({ seed: 3, days: 1 });

const resolverFor = (version: string) =>
  new SourceMapResolver({
    hasSourceMaps: () => Promise.resolve(true),
    findSourceMaps: (params) =>
      Promise.resolve(
        params.files
          .filter((file) => file === `~/${getBundlePath(version)}`)
          .map((file) => ({ file, storageKey: "map" })),
      ),
    readSourceMap: () => Promise.resolve(buildSourceMap({ bundle: scenario.bundle, version })),
    maxBytes: 10_000_000,
  });

describe("minifyStack", () => {
  it("should point every app frame of a browser error at the release bundle", () => {
    const definition = scenario.errors.find(
      (item) => item.platform === "browser" && item.stack.includes("/app/src/"),
    );
    const minified = minifyStack({
      bundle: scenario.bundle,
      origin: scenario.webOrigin,
      stack: definition?.stack ?? "",
      version: "2.1.0",
    });
    expect(minified).not.toContain("/app/src/");
    expect(minified).toContain(`${scenario.webOrigin}/${getBundlePath("2.1.0")}:1:`);
  });

  it("should symbolicate back to the original frames with the uploaded source map", async () => {
    const errors = normalizeSeedFixture({
      seed: 3,
      days: 1,
      volume: 1,
      platform: "browser",
    }).errors;
    const version = errors[0]?.resourceAttributes[ATTR_SERVICE_VERSION] ?? "";
    const sameVersion = errors.filter(
      (error) => error.resourceAttributes[ATTR_SERVICE_VERSION] === version,
    );
    const symbolicated = await symbolicateErrors({
      projectId: "project",
      errors: sameVersion,
      resolver: resolverFor(version),
      timeoutMs: 10_000,
    });
    const restored = symbolicated.filter((error) => error.rawStack !== null);
    expect(restored.length).toBeGreaterThan(0);
    expect(
      restored.every((error) =>
        parseJavaScriptStackTrace(error.stack ?? "")
          .frames.filter((frame) => frame.file.startsWith("src/"))
          .every((frame) => frame.callee !== null && frame.line !== null),
      ),
    ).toBe(true);
    expect(restored.some((error) => error.stack?.includes("src/web/"))).toBe(true);
  });
});
