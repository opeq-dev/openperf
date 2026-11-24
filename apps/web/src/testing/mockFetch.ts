import { vi } from "bun:test";

const readBody = async (request: Request): Promise<unknown> => {
  const text = await request.text();
  return text && request.headers.get("content-type")?.includes("json")
    ? (JSON.parse(text) as unknown)
    : null;
};

export const mockFetch = (routes: Record<string, unknown> = {}) => {
  const requests: Request[] = [];

  vi.spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const request = new Request(input, init);
        const route = `${request.method} ${new URL(request.url).pathname}`;
        const response = routes[route];
        requests.push(request);

        if (response instanceof Response) {
          return Promise.resolve(response.clone());
        }

        return Promise.resolve(
          route in routes
            ? Response.json(response)
            : Response.json({ code: "NOT_MOCKED", message: route }, { status: 404 }),
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  );

  return {
    readCalls: () =>
      Promise.all(
        requests.map(async (request) => {
          const url = new URL(request.url);
          return {
            method: request.method,
            path: `${url.pathname}${url.search}`,
            body: await readBody(request.clone()),
          };
        }),
      ),
  };
};
