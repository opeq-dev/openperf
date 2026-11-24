import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";
import { waitFor } from "@testing-library/react";

import { mockFetch } from "@/testing";

import { preloadIntegrationSettings } from "./preloadIntegrationSettings";

afterEach(() => {
  vi.restoreAllMocks();
});

const integrations = [
  { id: "g1", provider: "github" },
  { id: "l1", provider: "linear" },
  { id: "s1", provider: "slack" },
];

describe("preloadIntegrationSettings", () => {
  it("should load the code mappings and the repositories of each GitHub installation", async () => {
    const api = mockFetch({
      "GET /api/v1/integrations": integrations,
      "GET /api/v1/code-mappings": [],
      "GET /api/v1/integrations/g1/repositories": [],
    });
    await preloadIntegrationSettings({ provider: "github", queryClient: new QueryClient() });
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/v1/integrations",
      "/api/v1/code-mappings",
      "/api/v1/integrations/g1/repositories",
    ]);
  });

  it("should start loading the teams of each issue tracker without waiting for them", async () => {
    const api = mockFetch({ "GET /api/v1/integrations": integrations });
    await preloadIntegrationSettings({ provider: "linear", queryClient: new QueryClient() });
    await waitFor(async () =>
      expect((await api.readCalls()).map((call) => call.path)).toEqual([
        "/api/v1/integrations",
        "/api/v1/integrations/l1/teams",
      ]),
    );
  });

  it("should load only the integration list for a chat provider", async () => {
    const api = mockFetch({ "GET /api/v1/integrations": integrations });
    await preloadIntegrationSettings({ provider: "slack", queryClient: new QueryClient() });
    expect((await api.readCalls()).map((call) => call.path)).toEqual(["/api/v1/integrations"]);
  });
});
