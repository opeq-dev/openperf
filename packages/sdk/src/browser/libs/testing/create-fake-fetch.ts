import type { FakeFetch, FakeRequest } from "./types";

export const createFakeFetch = (
  respond: () => Promise<Response> | Response = () => new Response(null, { status: 200 }),
): FakeFetch => {
  const requests: FakeRequest[] = [];

  return {
    fetch: async (url, init) => {
      requests.push({ ...init, url });
      return await respond();
    },
    requests,
  };
};
