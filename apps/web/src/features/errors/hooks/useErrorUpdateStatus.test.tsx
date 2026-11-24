import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";
import { z } from "zod";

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
});
