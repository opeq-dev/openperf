import { describe, expect, it } from "vite-plus/test";

import { buildAttributeTree } from "./buildAttributeTree";
import type { AttributeTreeNode } from "./types";

const toOutline = (nodes: AttributeTreeNode[]): unknown[] =>
  nodes.map((node) =>
    node.children.length > 0
      ? { [node.label]: toOutline(node.children) }
      : `${node.label}=${node.value}`,
  );

describe("buildAttributeTree", () => {
  it("should group attributes that share a namespace", () => {
    expect(
      toOutline(buildAttributeTree({ "http.route": "/cart", "http.request.method": "GET" })),
    ).toEqual([{ http: ["request.method=GET", "route=/cart"] }]);
  });

  it("should nest a namespace that holds several attributes inside a group", () => {
    expect(
      toOutline(
        buildAttributeTree({
          "telemetry.sdk.name": "openperf",
          "telemetry.sdk.version": "0.18.2",
          "telemetry.distro.name": "acme",
        }),
      ),
    ).toEqual([
      {
        telemetry: ["distro.name=acme", { sdk: ["name=openperf", "version=0.18.2"] }],
      },
    ]);
  });

  it("should keep the full key of an attribute that has no siblings", () => {
    expect(buildAttributeTree({ "deployment.environment.name": "production" })).toEqual([
      {
        key: "deployment.environment.name",
        label: "deployment.environment.name",
        value: "production",
        children: [],
      },
    ]);
  });

  it("should list known namespaces first and lone attributes last", () => {
    expect(
      buildAttributeTree({
        "zone.a": "1",
        "zone.b": "2",
        "request.id": "req_1",
        "service.name": "api",
        "service.version": "1.0.0",
        "user.id": "u_1",
        "user.email": "a@b.c",
        cart: "3",
      }).map((node) => node.key),
    ).toEqual(["user", "service", "zone", "cart", "request.id"]);
  });

  it("should keep a key with an empty segment whole", () => {
    expect(
      buildAttributeTree({ "a..b": "1", ".a": "2", "a.": "3" }).map((node) => node.key),
    ).toEqual([".a", "a.", "a..b"]);
  });

  it("should list the value of a key that also prefixes other keys first in its group", () => {
    expect(toOutline(buildAttributeTree({ "feature.name": "checkout", feature: "on" }))).toEqual([
      { feature: ["feature=on", "name=checkout"] },
    ]);
  });
});
