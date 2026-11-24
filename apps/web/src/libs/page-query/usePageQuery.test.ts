import { afterEach, describe, expect, it, vi } from "bun:test";

import { act, waitFor } from "@testing-library/react";

import { createEnumField, createTextField } from "@/libs/query-expression";
import { mockFetch, renderHookInRouter } from "@/testing";

import { SCOPE_FIELDS } from "./constants";
import { definePageQuery } from "./definePageQuery";
import { testOrganization } from "./testing";
import { usePageQuery } from "./usePageQuery";

const query = definePageQuery({
  fields: [
    ...SCOPE_FIELDS,
    createEnumField({
      name: "level",
      label: "Level",
      options: ["error", "warning"],
      labels: { error: "Error", warning: "Warning" },
      defaultValues: ["error"],
    }),
    createTextField({ name: "message", label: "Message", placeholder: "" }),
  ],
});

const window = { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" };

const renderPageQuery = (search: Record<string, unknown> = {}) => {
  mockFetch({ "GET /api/v1/environments": { environments: [], hidden: [] } });
  const params = new URLSearchParams(
    Object.entries(search).map(([key, value]) => [key, JSON.stringify(value)]),
  );
  return renderHookInRouter({
    path: "logs",
    url: `/acme/logs?${params}`,
    organization: testOrganization,
    useHook: () => usePageQuery(query),
  });
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("usePageQuery", () => {
  it("should read the filters and the window from the url", async () => {
    const { result } = await renderPageQuery({
      ...window,
      level: ["warning", "unknown"],
      environment: ["production", ""],
      message: "timeout",
    });
    expect(result.current).toMatchObject({
      filters: {
        level: ["warning"],
        environment: ["production"],
        message: "timeout",
        projectIds: [],
      },
      params: { ...window, level: ["warning"], environment: ["production"], message: "timeout" },
      time: { ...window, custom: true },
      dirty: true,
    });
  });

  it("should apply the default filters to a clean url", async () => {
    const { result } = await renderPageQuery();
    expect(result.current).toMatchObject({
      filters: { level: ["error"] },
      snapshot: {},
      dirty: false,
    });
  });

  it("should leave the default selection out of the url", async () => {
    const { result, router } = await renderPageQuery({ level: ["warning"] });
    act(() => result.current?.setFilters({ level: ["error"], message: "boom" }));
    await waitFor(() => expect(router.state.location.search).toEqual({ message: "boom" }));
  });

  it("should drop the custom window once a range is picked", async () => {
    const { result, router } = await renderPageQuery({ ...window, message: "boom" });
    act(() => result.current?.time.onRangeChange("24h"));
    await waitFor(() =>
      expect(router.state.location.search).toEqual({ range: "24h", message: "boom" }),
    );
  });

  it("should drop the range once a custom window is picked", async () => {
    const { result, router } = await renderPageQuery({ range: "24h" });
    act(() => result.current?.time.onCustomChange(window));
    await waitFor(() => expect(router.state.location.search).toEqual(window));
  });

  it("should clear the filters and the window on reset", async () => {
    const { result, router } = await renderPageQuery({
      range: "24h",
      message: "boom",
      traceId: "t1",
    });
    act(() => result.current?.reset());
    await waitFor(() => expect(router.state.location.search).toEqual({ traceId: "t1" }));
  });

  it("should merge a search patch into the url", async () => {
    const { result, router } = await renderPageQuery({ range: "24h" });
    act(() => result.current?.setSearch({ message: "boom" }));
    await waitFor(() =>
      expect(router.state.location.search).toEqual({ range: "24h", message: "boom" }),
    );
  });

  it("should snapshot only the query params of the url", async () => {
    const { result } = await renderPageQuery({ range: "24h", level: ["warning"], traceId: "t1" });
    expect(result.current?.snapshot).toEqual({ range: "24h", level: ["warning"] });
  });
});
