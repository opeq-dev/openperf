import { describe, expect, it } from "bun:test";

import {
  InstrumentationBase,
  InstrumentationNodeModuleDefinition,
} from "@opentelemetry/instrumentation";

import { getInstrumentedModules } from "./get-instrumented-modules";

class PostgresInstrumentation extends InstrumentationBase {
  constructor() {
    super("postgres", "1.0.0", { enabled: false });
  }

  protected override init() {
    return ["pg", "pg-pool", "pg"].map((name) => {
      return new InstrumentationNodeModuleDefinition(name, ["*"]);
    });
  }
}

describe("getInstrumentedModules", () => {
  it("should list each module the instrumentations patch once", () => {
    expect(
      getInstrumentedModules([new PostgresInstrumentation(), new PostgresInstrumentation()]),
    ).toEqual(["pg", "pg-pool"]);
  });
});
