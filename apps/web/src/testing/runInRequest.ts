import { createServerEntry } from "@tanstack/react-start/server";

interface RunInRequestParams<Result> {
  callback: () => Promise<Result> | Result;
  headers?: Record<string, string>;
  url?: string;
}

export const runInRequest = async <Result>({
  callback,
  headers = {},
  url = "http://localhost/",
}: RunInRequestParams<Result>) => {
  const request = new Request(url);
  Object.entries(headers).forEach(([name, value]) => request.headers.set(name, value));
  const outcome = Promise.withResolvers<Result>();

  await createServerEntry({
    fetch: async () => {
      try {
        outcome.resolve(await callback());
      } catch (error) {
        outcome.reject(error);
      }

      return new Response();
    },
  }).fetch(request);

  return outcome.promise;
};
