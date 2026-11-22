import Fastify, { type FastifyRequest } from "fastify";

import type { AuthenticatedRequest } from "../common/auth";

interface BuildTestRequestParams extends Pick<
  AuthenticatedRequest,
  "apiToken" | "organizationId" | "organizationRole" | "session"
> {
  headers?: Record<string, string>;
}

export const buildTestRequest = async ({
  headers,
  ...fields
}: BuildTestRequestParams = {}): Promise<AuthenticatedRequest> => {
  const requests: FastifyRequest[] = [];
  const server = Fastify();

  server.get("/", (request) => {
    requests.push(request);
    return null;
  });

  await server.inject({ method: "GET", url: "/", ...(headers ? { headers } : {}) });

  const [request] = requests;

  if (!request) {
    throw new Error("The test request never reached the route");
  }

  return Object.assign(request, fields);
};
