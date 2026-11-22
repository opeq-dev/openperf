import { ATTR_DEPLOYMENT_ENVIRONMENT_NAME } from "@openperf/shared/attributes";
import { describe, expect, it } from "vite-plus/test";

import { buildResourceContext } from "./build-resource-context";

const resourceOf = (attributes: Record<string, string>) => ({
  attributes: Object.entries(attributes).map(([key, value]) => ({
    key,
    value: { stringValue: value },
  })),
  droppedAttributesCount: 0,
});

describe("buildResourceContext", () => {
  it("should fall back to the legacy deployment environment attribute", () => {
    expect(
      buildResourceContext(resourceOf({ "deployment.environment": "staging" })).environment,
    ).toBe("staging");
  });

  it("should prefer the current environment attribute over the legacy one", () => {
    expect(
      buildResourceContext(
        resourceOf({
          [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
          "deployment.environment": "staging",
        }),
      ).environment,
    ).toBe("production");
  });

  it("should use defaults when the resource is missing", () => {
    expect(buildResourceContext(undefined)).toEqual({
      values: {},
      environment: "default",
      serviceName: "unknown",
      platform: "server",
    });
  });
});
