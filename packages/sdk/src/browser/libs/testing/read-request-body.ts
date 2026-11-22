import type { FakeRequest } from "./types";

export const readRequestBody = async (request: FakeRequest): Promise<string> => {
  return await new Response(
    request.headers["content-encoding"] === "gzip"
      ? request.body.stream().pipeThrough(new DecompressionStream("gzip"))
      : request.body,
  ).text();
};
