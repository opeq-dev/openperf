import { afterAll, describe, expect, it } from "bun:test";

import {
  buildTestImageUpload,
  createTestApp,
  createTestOrganization,
  createTestTenant,
  postTestAuth,
  signUpTestUser,
} from "../../testing";

const app = await createTestApp();

afterAll(() => app.close());

const createOrganization = (cookie: string, remoteAddress: string) => {
  const slug = `org-${crypto.randomUUID()}`;
  return postTestAuth({
    app,
    cookie,
    path: "/organization/create",
    remoteAddress,
    payload: { name: slug, slug },
  });
};

describe("organization limits", () => {
  it("should refuse an eleventh organization of one user", async () => {
    const user = await signUpTestUser(app);
    await Promise.all(
      Array.from({ length: 10 }, () => createTestOrganization({ app, cookie: user.cookie })),
    );
    const response = await createOrganization(user.cookie, "10.255.0.1");
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      code: "YOU_HAVE_REACHED_THE_MAXIMUM_NUMBER_OF_ORGANIZATIONS",
    });
  });

  it("should slow down an address that creates organizations too often", async () => {
    const user = await signUpTestUser(app);
    const statuses = [];

    for (let attempt = 0; attempt < 6; attempt += 1) {
      statuses.push((await createOrganization(user.cookie, "10.255.0.2")).statusCode);
    }

    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });
});

const logoOwner = await createTestTenant(app);

describe("organization logo", () => {
  const owner = logoOwner;

  const uploadLogo = async () =>
    new URL(
      (
        await owner.request({
          method: "PUT",
          url: "/api/v1/organizations/logo",
          ...(await buildTestImageUpload()),
        })
      ).json<{ logo: string }>().logo,
    ).pathname;

  it("should serve the uploaded logo to anyone", async () => {
    const response = await app.inject({ url: await uploadLogo() });
    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toBe("image/webp");
  });

  it("should remove the previous logo once a new one is uploaded", async () => {
    const previous = await uploadLogo();
    const current = await uploadLogo();
    expect((await app.inject({ url: previous })).json()).toMatchObject({
      code: "IMAGE_NOT_FOUND",
    });
    expect((await app.inject({ url: current })).statusCode).toBe(200);
  });

  it("should answer IMAGE_NOT_FOUND for an unknown version", async () => {
    const response = await app.inject({
      url: `/api/v1/organizations/${owner.organizationId}/logo/${crypto.randomUUID()}`,
    });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "IMAGE_NOT_FOUND" });
  });
});
