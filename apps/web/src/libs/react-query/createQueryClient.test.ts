import { afterEach, describe, expect, it, vi } from "bun:test";

import { setupI18n } from "@lingui/core";
import { toastManager } from "@openperf/deft";

import { sessionQueryKey } from "@/libs/auth";

import { createQueryClient } from "./createQueryClient";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

const runMutation = (
  queryClient: ReturnType<typeof createQueryClient>,
  options: { fails?: boolean; meta: Record<string, unknown> },
) =>
  queryClient
    .getMutationCache()
    .build(queryClient, {
      mutationFn: () =>
        options.fails
          ? Promise.reject({ code: "HTTP_500", message: "Raw", details: null, requestId: "1" })
          : Promise.resolve("done"),
      meta: options.meta,
    })
    .execute(undefined)
    .catch(() => null);

const unauthorized = {
  code: "AUTHENTICATION_REQUIRED",
  message: "Raw",
  details: null,
  requestId: "1",
  status: 401,
};

const originalFetch = globalThis.fetch;

const stubSessionFetch = () => {
  const fetchMock = vi.fn<(input: RequestInfo | URL) => Promise<Response>>(() =>
    Promise.resolve(Response.json(null)),
  );
  globalThis.fetch = Object.assign(fetchMock, { preconnect: originalFetch.preconnect });
  return fetchMock;
};

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

describe("createQueryClient", () => {
  it("should treat keys that differ only by base url as the same query", () => {
    const queryClient = createQueryClient(i18n);
    queryClient.setQueryData([{ _id: "list", baseUrl: "http://server" }], "cached");
    expect(queryClient.getQueryData([{ _id: "list", baseUrl: "http://browser" }])).toBe("cached");
  });

  it("should invalidate and refetch the queries named in the mutation meta", async () => {
    const queryClient = createQueryClient(i18n);
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const refetch = vi.spyOn(queryClient, "refetchQueries");
    await runMutation(queryClient, {
      meta: { invalidates: { queryKey: ["a"] }, refetches: { queryKey: ["b"] } },
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["a"] });
    expect(refetch).toHaveBeenCalledWith({ queryKey: ["b"] });
  });

  it("should show the success toast from the mutation meta", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    await runMutation(createQueryClient(i18n), {
      meta: { successToast: { id: "saved", title: "Saved" } },
    });
    expect(add).toHaveBeenCalledWith({ id: "saved", title: "Saved" });
  });

  it("should show an error toast with a localized message when the mutation has an error title", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    await runMutation(createQueryClient(i18n), {
      fails: true,
      meta: { errorTitle: "Could not save" },
    });
    expect(add).toHaveBeenCalledWith({
      id: "mutation-error:Could not save",
      title: "Could not save",
      description: "The server hit an error. Try again later.",
      type: "danger",
    });
  });

  it("should stay silent about a failed mutation without an error title", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    await runMutation(createQueryClient(i18n), { fails: true, meta: {} });
    expect(add).not.toHaveBeenCalled();
  });

  it("should recheck the session when a query is rejected as unauthenticated", async () => {
    const fetchMock = stubSessionFetch();
    const queryClient = createQueryClient(i18n);
    await queryClient
      .query({ queryKey: ["list"], queryFn: () => Promise.reject(unauthorized) })
      .catch(() => null);
    while (fetchMock.mock.calls.length === 0) {
      await Bun.sleep(1);
    }
    expect(
      fetchMock.mock.calls.map(([input]) => (input instanceof Request ? input.url : String(input))),
    ).toContainEqual(expect.stringContaining("/api/auth/get-session"));
  });

  it("should recheck the session when a mutation is rejected as unauthenticated", async () => {
    const fetchMock = stubSessionFetch();
    const queryClient = createQueryClient(i18n);
    await queryClient
      .getMutationCache()
      .build(queryClient, { mutationFn: () => Promise.reject(unauthorized) })
      .execute(undefined)
      .catch(() => null);
    while (fetchMock.mock.calls.length === 0) {
      await Bun.sleep(1);
    }
    expect(fetchMock).toHaveBeenCalled();
  });

  it("should not recheck the session when a query fails for another reason", async () => {
    const fetchMock = stubSessionFetch();
    const queryClient = createQueryClient(i18n);
    await queryClient
      .query({
        queryKey: ["list"],
        queryFn: () => Promise.reject({ ...unauthorized, code: "HTTP_500", status: 500 }),
      })
      .catch(() => null);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("should drop the other cached queries when the session comes back empty", async () => {
    const queryClient = createQueryClient(i18n);
    queryClient.setQueryData(["list"], "cached");
    await queryClient.query({ queryKey: sessionQueryKey, queryFn: () => null });
    expect(queryClient.getQueryData(["list"])).toBeUndefined();
    expect(queryClient.getQueryData(sessionQueryKey)).toBeNull();
  });

  it("should keep the cached queries while the session is active", async () => {
    const queryClient = createQueryClient(i18n);
    queryClient.setQueryData(["list"], "cached");
    await queryClient.query({ queryKey: sessionQueryKey, queryFn: () => ({ user: {} }) });
    expect(queryClient.getQueryData(["list"])).toBe("cached");
  });
});
