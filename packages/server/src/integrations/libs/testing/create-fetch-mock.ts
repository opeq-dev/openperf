import { vi } from "vite-plus/test";

import type { Fetcher } from "../../types";

export const createFetchMock = (...responses: [Response, ...Response[]]) => {
  let calls = 0;

  return vi.fn<Fetcher>((url) => {
    const response = responses[Math.min(calls, responses.length - 1)] ?? responses[0];
    calls += 1;

    if (!Object.hasOwn(response, "url")) {
      Object.defineProperty(response, "url", { value: url });
    }

    return Promise.resolve(response);
  });
};
