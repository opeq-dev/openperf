import type { FastifyRequest } from "fastify";

import { CLIENT_IP_HEADER, REQUEST_ID_HEADER } from "../constants";

export const getAuthHeaders = (request: Pick<FastifyRequest, "headers" | "id" | "ip">) => {
  const headers = new Headers(
    Object.entries(request.headers).flatMap(([key, value]) =>
      [value ?? []].flat().map((entry): [string, string] => [key, entry]),
    ),
  );

  headers.set(CLIENT_IP_HEADER, request.ip);
  headers.set(REQUEST_ID_HEADER, request.id);
  return headers;
};
