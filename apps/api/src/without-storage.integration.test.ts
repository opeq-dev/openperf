import { afterAll, describe, expect, it } from "bun:test";

import { createApp } from "./create-app";
import { buildTestImageUpload, createTestEnvironment, createTestTenant } from "./testing";

const app = await createApp({ ...createTestEnvironment(), STORAGE_S3_BUCKET: undefined });
await app.init();
await app.getHttpAdapter().getInstance().ready();

afterAll(() => app.close());

const owner = await createTestTenant(app);
const image = await buildTestImageUpload();

describe("an api without object storage", () => {
  it.each([
    {
      name: "an avatar upload",
      request: { method: "PUT", url: "/api/v1/users/me/avatar", ...image },
    },
    {
      name: "a logo upload",
      request: { method: "PUT", url: "/api/v1/organizations/logo", ...image },
    },
    {
      name: "an avatar",
      request: {
        method: "GET",
        url: `/api/v1/users/${owner.userId}/avatar/${crypto.randomUUID()}`,
      },
    },
    {
      name: "a source map upload",
      request: {
        method: "POST",
        url: `/api/v1/projects/${owner.projectId}/releases/1.0.0/source-maps`,
        ...image,
      },
    },
    {
      name: "a replay",
      request: {
        method: "GET",
        url: `/api/v1/replays/${crypto.randomUUID().replaceAll("-", "")}/segments?from=0&to=0`,
      },
    },
  ] as const)("should refuse $name with STORAGE_NOT_CONFIGURED", async ({ request }) => {
    const response = await owner.request(request);

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "STORAGE_NOT_CONFIGURED" });
  });

  it("should remove an avatar that was never stored", async () => {
    const response = await owner.request({ method: "DELETE", url: "/api/v1/users/me/avatar" });

    expect(response.json()).toEqual({ image: null });
  });
});
