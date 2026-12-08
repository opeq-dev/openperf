import { describe, expect, it } from "bun:test";

import type { Answers, Install } from "../../types";
import { buildNextSteps } from "./build-next-steps";

const domain: Answers["site"] = { kind: "domain", domain: "perf.example.com" };
const github: Answers["signIn"] = { method: "github", clientId: "id", clientSecret: "secret" };

const build = (proxy: Install["proxy"], answers: Answers) => {
  return buildNextSteps({
    answers,
    install: { directory: "/opt/openperf", preset: "prod", proxy },
  });
};

describe("buildNextSteps", () => {
  it.each([
    { name: "a domain behind your own proxy", proxy: "external", site: domain, expected: true },
    { name: "a domain behind Caddy", proxy: "caddy", site: domain, expected: false },
    { name: "a local install", proxy: "external", site: { kind: "local" }, expected: false },
  ] satisfies {
    expected: boolean;
    name: string;
    proxy: Install["proxy"];
    site: Answers["site"];
  }[])("should list the proxy ports only for $name when $expected", ({ proxy, site, expected }) => {
    expect(build(proxy, { site, signIn: github }).includes("ingest    → 127.0.0.1:4100")).toBe(
      expected,
    );
  });

  it("should point at the worker logs when sign-in codes go to the logs", () => {
    expect(build("external", { site: { kind: "local" }, signIn: { method: "log" } })).toContain(
      "Sign-in codes:  openperf-setup logs worker-jobs",
    );
  });
});
