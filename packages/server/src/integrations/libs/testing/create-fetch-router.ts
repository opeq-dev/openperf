import { vi } from "vite-plus/test";

import type { Fetcher } from "../../types";

export const createFetchRouter = (routes: Record<string, () => Response>) =>
  vi.fn<Fetcher>((url, init) => {
    const route = `${init.method ?? "GET"} ${new URL(url).pathname}`;
    const respond = routes[route];

    if (!respond) {
      return Promise.reject(new Error(`unexpected ${route}`));
    }

    return Promise.resolve(Object.defineProperty(respond(), "url", { value: url }));
  });
