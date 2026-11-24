import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";
import { z } from "zod";

import { errorFindOneQueryKey, type ErrorGroupStatus } from "@/libs/api";
import { renderHookWithProviders } from "@/testing";

import type { ErrorTriageTarget } from "../types";
import { useErrorUpdateStatus } from "./useErrorUpdateStatus";

afterEach(() => {
  vi.restoreAllMocks();
});

const target = (id: string, status: ErrorTriageTarget["status"]): ErrorTriageTarget => ({
  id,
  status,
  type: "TypeError",
  message: "boom",
});

const mockStatusApi = () =>
  vi.spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(() => Promise.resolve(Response.json([])), {
      preconnect: globalThis.fetch.preconnect,
    }),
  );

const statusCall = z.object({ ids: z.array(z.string()), status: z.string() });

const readStatusCalls = (fetch: ReturnType<typeof mockStatusApi>) =>
  Promise.all(
    fetch.mock.calls.map(async ([input]) => {
      const request = input instanceof Request ? input : new Request(String(input));
      return statusCall.parse(await request.json());
    }),
  );

describe("useErrorUpdateStatus", () => {
  it("should send large selections in batches", async () => {
    const fetch = mockStatusApi();
    const { result } = renderHookWithProviders(() => useErrorUpdateStatus());
    const targets = Array.from({ length: 201 }, (_, index) => target(`g${index}`, "unresolved"));
    await act(() => result.current.mutateAsync({ status: "resolved", targets }));
    expect((await readStatusCalls(fetch)).map((call) => call.ids.length)).toEqual([200, 1]);
  });

  it.each<{ count: number; description: string; status: ErrorGroupStatus; title: string }>([
    {
      status: "unresolved",
      count: 1,
      title: "1 error reopened",
      description: "Back in the list. New events are tracked as usual.",
    },
    {
      status: "regressed",
      count: 2,
      title: "2 errors regressed",
      description: "Flagged as broken again after a fix.",
    },
    {
      status: "resolved",
      count: 1,
      title: "1 error resolved",
      description: "A new event reopens it as regressed.",
    },
    {
      status: "archived",
      count: 2,
      title: "2 errors archived",
      description: "Hidden from the list. New events are still recorded.",
    },
    {
      status: "ignored",
      count: 2,
      title: "2 errors ignored",
      description: "Hidden from the list. New events will be dropped.",
    },
  ])(
    "should confirm how many errors became $status",
    async ({ count, description, status, title }) => {
      mockStatusApi();
      const add = vi.spyOn(toastManager, "add");
      const { result } = renderHookWithProviders(() => useErrorUpdateStatus());
      await act(() =>
        result.current.mutateAsync({
          status,
          targets: Array.from({ length: count }, (_, index) => target(`g${index}`, "unresolved")),
        }),
      );
      expect(add.mock.lastCall?.[0]).toEqual({ id: "error-status", title, description });
    },
  );

  it("should mark the loaded error for a refresh once its status changes", async () => {
    mockStatusApi();
    const { queryClient, result } = renderHookWithProviders(() => useErrorUpdateStatus());
    const key = errorFindOneQueryKey({ path: { id: "g1" } });
    queryClient.setQueryData(key, null);
    await act(() =>
      result.current.mutateAsync({ status: "resolved", targets: [target("g1", "unresolved")] }),
    );
    expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true);
  });
});
