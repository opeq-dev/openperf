import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { renderHookInRouter } from "@/testing";

import { useOccurrenceNavigation } from "./useOccurrenceNavigation";

const range = { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" };

const bucket = { from: "2026-11-01T06:00:00.000Z", to: "2026-11-01T07:00:00.000Z" };

const toOccurrence = (id: string) => ({ occurrence: { id, traceId: `trace-${id}` } });

const mockApi = (respond: (url: URL) => unknown) => {
  const urls: URL[] = [];

  vi.spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = new URL(new Request(input, init).url);
        urls.push(url);
        return Response.json(await respond(url));
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  );

  return urls;
};

const respondWithOccurrences = (url: URL) =>
  url.pathname.startsWith("/api/v1/traces/")
    ? { traceId: url.pathname.split("/").at(-1) }
    : toOccurrence(url.searchParams.get("eventId") ?? "ev1");

const renderNavigation = () =>
  renderHookInRouter({
    path: "errors/$id",
    url: "/acme/errors/e1",
    useHook: () => useOccurrenceNavigation({ errorId: "e1", eventId: undefined, ...range }),
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useOccurrenceNavigation", () => {
  it("should open the selected occurrence once it and its trace are loaded", async () => {
    const urls = mockApi(respondWithOccurrences);
    const { result, router } = await renderNavigation();

    await act(() => result.current?.select("ev2"));

    expect(router.state.location.search).toEqual({ occurrence: "ev2" });
    expect(urls.map((url) => url.pathname)).toContain("/api/v1/traces/trace-ev2");
    expect(result.current?.isPending).toBe(false);
  });

  it("should open only the latest of overlapping selections", async () => {
    const { promise: slow, resolve } = Promise.withResolvers<unknown>();
    mockApi((url) =>
      url.searchParams.get("eventId") === "ev2" ? slow : respondWithOccurrences(url),
    );
    const { result, router } = await renderNavigation();

    let first: Promise<void> | undefined;
    act(() => {
      first = result.current?.select("ev2");
    });
    await act(() => result.current?.select("ev3"));
    resolve(toOccurrence("ev2"));
    await act(() => first);

    expect(router.state.location.search).toEqual({ occurrence: "ev3" });
  });

  it("should open the first occurrence of a picked chart bucket", async () => {
    const urls = mockApi((url) =>
      url.searchParams.has("bucketFrom") ? toOccurrence("ev9") : respondWithOccurrences(url),
    );
    const { result, router } = await renderNavigation();

    await act(() => result.current?.selectBucket(bucket));

    expect(router.state.location.search).toEqual({ occurrence: "ev9" });
    expect(urls.filter((url) => url.searchParams.get("eventId") === "ev9")).toEqual([]);
    expect(result.current?.pendingAt).toBeUndefined();
  });

  it("should still open the selected occurrence when its prefetch fails", async () => {
    mockApi((url) => {
      if (url.searchParams.get("eventId") === "ev2") {
        throw new Error("Network failure");
      }

      return respondWithOccurrences(url);
    });
    const { result, router } = await renderNavigation();

    await act(() => result.current?.select("ev2"));

    expect(router.state.location.search).toEqual({ occurrence: "ev2" });
  });

  it.each([
    { name: "has none", respond: () => ({ occurrence: null }) },
    {
      name: "fails to load",
      respond: () => {
        throw new Error("Network failure");
      },
    },
  ])("should stay on the current occurrence when the bucket $name", async ({ respond }) => {
    mockApi((url) =>
      url.searchParams.has("bucketFrom") ? respond() : respondWithOccurrences(url),
    );
    const { result, router } = await renderNavigation();

    await act(() => result.current?.selectBucket(bucket));

    expect(router.state.location.search).toEqual({});
    expect(result.current?.isPending).toBe(false);
  });

  it("should mark the picked bucket as pending while it loads", async () => {
    const { promise: slow, resolve } = Promise.withResolvers<unknown>();
    mockApi((url) => (url.searchParams.has("bucketFrom") ? slow : respondWithOccurrences(url)));
    const { result } = await renderNavigation();

    let selecting: Promise<void> | undefined;
    act(() => {
      selecting = result.current?.selectBucket(bucket);
    });

    expect(result.current).toMatchObject({ isPending: true, pendingAt: bucket.from });

    resolve({ occurrence: null });
    await act(() => selecting);
  });
});
