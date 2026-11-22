import { Reflector } from "@nestjs/core";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import { RateLimiter } from "@openperf/server/http";
import { member } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";
import { and, eq } from "drizzle-orm";
import { PinoLogger } from "nestjs-pino";
import { afterAll, describe, expect, it, vi } from "vite-plus/test";

import {
  addTestMember,
  bindTestRequest,
  buildTestRequest,
  createTestApiToken,
  createTestApp,
  createTestTenants,
  signUpTestUser,
  TEST_API_DATABASE_URL,
} from "../../../testing";
import { StateRedis } from "../../stores";
import { AuthToken, ORGANIZATION_HEADER } from "../constants";
import { Access } from "./access.decorator";
import { AllowApiToken } from "./allow-api-token.decorator";
import { SessionGuard } from "./session.guard";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await app.close();
  await client.close();
});

const { owner, outsider, teammate } = await createTestTenants({ app, role: "member" });
const admin = await addTestMember({ app, owner, role: "admin" });
const writeToken = await createTestApiToken({ app, tenant: owner, scope: "write" });
const readToken = await createTestApiToken({ app, tenant: owner, scope: "read" });
const loner = await signUpTestUser(app);
const revoked = await addTestMember({ app, owner, role: "member" });
await database
  .delete(member)
  .where(and(eq(member.organizationId, owner.organizationId), eq(member.userId, revoked.userId)));
const project = { name: "Created by the guard test", type: "js" };

class TokenController {
  @Access("read")
  @AllowApiToken()
  list(this: void) {
    return [];
  }

  @Access("owner")
  @AllowApiToken()
  listForOwner(this: void) {
    return [];
  }

  undeclared(this: void) {
    return [];
  }
}

const createGuard = (limit: number) => {
  const logger = new PinoLogger({});
  vi.spyOn(logger, "assign").mockReturnValue();

  return new SessionGuard(
    new Reflector(),
    app.get(AuthToken),
    new RateLimiter({
      redis: app.get(StateRedis),
      prefix: `test:${crypto.randomUUID()}`,
      limit,
      windowMs: 60_000,
    }),
    database,
    logger,
  );
};

interface AuthenticateParams {
  guard: SessionGuard;
  handler?: "list" | "listForOwner" | "undeclared";
  token: string;
}

const authenticate = async ({ guard, handler = "list", token }: AuthenticateParams) => {
  const request = await buildTestRequest({ headers: { authorization: `Bearer ${token}` } });

  return guard.canActivate(
    new ExecutionContextHost([request], TokenController, TokenController.prototype[handler]),
  );
};

describe("SessionGuard", () => {
  it.each([
    {
      caller: "an anonymous caller",
      request: bindTestRequest({ app, headers: {} }),
      route: { url: "/api/v1/projects" },
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
    },
    {
      caller: "a user without an organization",
      request: bindTestRequest({ app, headers: { cookie: loner.cookie } }),
      route: { url: "/api/v1/projects" },
      status: 400,
      code: "ORGANIZATION_REQUIRED",
    },
    {
      caller: "a user relying on the active organization",
      request: bindTestRequest({ app, headers: { cookie: owner.cookie } }),
      route: { url: "/api/v1/projects" },
      status: 200,
      code: undefined,
    },
    {
      caller: "a user with a blank organization header",
      request: bindTestRequest({
        app,
        headers: { cookie: owner.cookie, [ORGANIZATION_HEADER]: " " },
      }),
      route: { url: "/api/v1/projects" },
      status: 200,
      code: undefined,
    },
    {
      caller: "a user whose active organization membership was revoked",
      request: bindTestRequest({ app, headers: { cookie: revoked.cookie } }),
      route: { url: "/api/v1/projects" },
      status: 403,
      code: "ORGANIZATION_ACCESS_DENIED",
    },
    {
      caller: "a user with a padded organization header",
      request: bindTestRequest({
        app,
        headers: { cookie: owner.cookie, [ORGANIZATION_HEADER]: ` ${owner.organizationId} ` },
      }),
      route: { url: "/api/v1/projects" },
      status: 200,
      code: undefined,
    },
    {
      caller: "a user outside the selected organization",
      request: bindTestRequest({
        app,
        headers: { cookie: outsider.cookie, [ORGANIZATION_HEADER]: owner.organizationId },
      }),
      route: { url: "/api/v1/projects" },
      status: 403,
      code: "ORGANIZATION_ACCESS_DENIED",
    },
    {
      caller: "a member reading",
      request: teammate.request,
      route: { url: "/api/v1/projects" },
      status: 200,
      code: undefined,
    },
    {
      caller: "a member writing",
      request: teammate.request,
      route: { method: "POST", url: "/api/v1/projects", payload: project },
      status: 403,
      code: "ORGANIZATION_WRITE_ACCESS_DENIED",
    },
    {
      caller: "an admin on an owner route",
      request: admin.request,
      route: { url: "/api/v1/webhooks" },
      status: 403,
      code: "ORGANIZATION_OWNER_ACCESS_DENIED",
    },
    {
      caller: "a write token writing",
      request: writeToken.request,
      route: { method: "POST", url: "/api/v1/projects", payload: project },
      status: 201,
      code: undefined,
    },
    {
      caller: "a read token writing",
      request: readToken.request,
      route: { method: "POST", url: "/api/v1/projects", payload: project },
      status: 403,
      code: "API_TOKEN_NOT_ALLOWED",
    },
    {
      caller: "a read token on an authenticated route without api tokens",
      request: readToken.request,
      route: { method: "DELETE", url: "/api/v1/users/me/avatar" },
      status: 403,
      code: "API_TOKEN_NOT_ALLOWED",
    },
    {
      caller: "a token on a route without api tokens",
      request: writeToken.request,
      route: { url: "/api/v1/api-tokens" },
      status: 403,
      code: "API_TOKEN_NOT_ALLOWED",
    },
  ] as const)("should answer $status to $caller", async ({ request, route, status, code }) => {
    const response = await request(route);
    expect({
      status: response.statusCode,
      code: response.json<{ code?: string }>().code,
    }).toEqual({ status, code });
  });

  it("should pick the first organization of an array-valued organization header", async () => {
    const request = await buildTestRequest({ headers: { cookie: owner.cookie } });
    request.headers[ORGANIZATION_HEADER] = [owner.organizationId, outsider.organizationId];

    await expect(
      createGuard(10).canActivate(
        new ExecutionContextHost([request], TokenController, TokenController.prototype.list),
      ),
    ).resolves.toBe(true);
    expect(request.organizationId).toBe(owner.organizationId);
  });

  it("should throw for a route that declares neither public nor access", async () => {
    await expect(
      authenticate({ guard: createGuard(10), token: writeToken.token, handler: "undeclared" }),
    ).rejects.toThrow("TokenController.undeclared declares neither @Public nor @Access");
  });

  it("should refuse a write API token on an owner route that allows API tokens", async () => {
    await expect(
      authenticate({ guard: createGuard(10), token: writeToken.token, handler: "listForOwner" }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("should refuse every API token from an address once it presented too many invalid ones", async () => {
    const guard = createGuard(2);

    await expect(authenticate({ guard, token: "opt_fake" })).rejects.toMatchObject({ status: 401 });
    await expect(authenticate({ guard, token: "opt_fake" })).rejects.toMatchObject({ status: 401 });
    await expect(authenticate({ guard, token: writeToken.token })).rejects.toMatchObject({
      status: 429,
    });
  });

  it("should not count a valid API token against its address", async () => {
    const guard = createGuard(1);

    await expect(authenticate({ guard, token: writeToken.token })).resolves.toBe(true);
    await expect(authenticate({ guard, token: writeToken.token })).resolves.toBe(true);
    await expect(authenticate({ guard, token: "opt_fake" })).rejects.toMatchObject({ status: 401 });
  });
});
