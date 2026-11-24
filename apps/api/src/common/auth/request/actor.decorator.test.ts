import "reflect-metadata";
import { describe, expect, it } from "bun:test";

import type { ExecutionContext } from "@nestjs/common";
import { ROUTE_ARGS_METADATA } from "@nestjs/common/constants";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import { z } from "zod";

import { buildTestRequest, readHttpError } from "../../../testing";
import type { ActorOptions } from "../types";
import { Actor } from "./actor.decorator";

const routeArgsSchema = z.record(
  z.string(),
  z.object({
    data: z.unknown(),
    factory: z.custom<(data: unknown, context: ExecutionContext) => unknown>(
      (value) => typeof value === "function",
    ),
  }),
);

const readActor = (request: object, options?: ActorOptions) => {
  class Route {
    handle() {
      return null;
    }
  }

  Actor(options)(Route.prototype, "handle", 0);

  const [arg] = Object.values(
    routeArgsSchema.parse(Reflect.getMetadata(ROUTE_ARGS_METADATA, Route, "handle")),
  );

  return arg?.factory(arg.data, new ExecutionContextHost([request]));
};

const apiToken = { id: "t1", name: "CI", organizationId: "org-1", scope: "write" } as const;

describe("Actor", () => {
  it("should read the user and the organization of a session", async () => {
    const request = await buildTestRequest({
      organizationId: "org-1",
      session: { user: { id: "u1" } },
    });

    expect(readActor(request)).toEqual({ organizationId: "org-1", userId: "u1" });
  });

  it("should read the organization of an api token when the route takes tokens", async () => {
    expect(readActor(await buildTestRequest({ apiToken }), { apiToken: true })).toEqual({
      organizationId: "org-1",
      userId: null,
    });
  });

  it.each([
    { name: "an api token", fields: { apiToken }, status: 403, code: "API_TOKEN_NOT_ALLOWED" },
    { name: "no session user", fields: {}, status: 401, code: "AUTHENTICATION_REQUIRED" },
  ])("should refuse $name on a route that needs a user", async ({ fields, status, code }) => {
    const request = await buildTestRequest(fields);

    expect(await readHttpError(() => readActor(request))).toMatchObject({
      status,
      response: { code },
    });
  });
});
