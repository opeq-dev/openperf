import { afterAll, describe, expect, it } from "vite-plus/test";

import { buildTestImageUpload, createTestApp, createTestTenant } from "../../testing";

const app = await createTestApp();

afterAll(() => app.close());

const user = await createTestTenant(app);

const uploadAvatar = async () =>
  new URL(
    (
      await user.request({
        method: "PUT",
        url: "/api/v1/users/me/avatar",
        ...(await buildTestImageUpload()),
      })
    ).json<{ image: string }>().image,
  ).pathname;

describe("user avatar", () => {
  it("should serve the uploaded avatar to anyone", async () => {
    const response = await app.inject({ url: await uploadAvatar() });
    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("image/webp");
  });

  it("should remove the previous avatar once a new one is uploaded", async () => {
    const previous = await uploadAvatar();
    const current = await uploadAvatar();
    expect((await app.inject({ url: previous })).json()).toMatchObject({
      code: "IMAGE_NOT_FOUND",
    });
    expect((await app.inject({ url: current })).statusCode).toBe(200);
  });

  it("should remove the avatar", async () => {
    const url = await uploadAvatar();
    const removed = await user.request({ method: "DELETE", url: "/api/v1/users/me/avatar" });
    expect(removed.json()).toEqual({ image: null });
    expect((await app.inject({ url })).json()).toMatchObject({ code: "IMAGE_NOT_FOUND" });
  });

  it("should answer IMAGE_NOT_FOUND for an unknown version", async () => {
    const response = await app.inject({
      url: `/api/v1/users/${user.userId}/avatar/${crypto.randomUUID()}`,
    });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "IMAGE_NOT_FOUND" });
  });
});
