import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestApp, createTestTenant } from "../../testing";

const app = await createTestApp();

afterAll(() => app.close());

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);

const createProject = async () =>
  (
    await owner.request({
      method: "POST",
      url: "/api/v1/projects",
      payload: { name: "Checkout", type: "node" },
    })
  ).json<{ id: string }>().id;

interface ShipReleasesParams {
  previous: boolean;
  ref?: string;
}

const shipReleases = async ({ previous, ref }: ShipReleasesParams) => {
  const projectId = await createProject();
  const ship = async (version: string) =>
    (
      await owner.request({
        method: "PUT",
        url: `/api/v1/releases/by-version/${version}/projects/${projectId}`,
        payload: ref ? { ref } : {},
      })
    ).json<{ id: string }>().id;

  if (previous) {
    await ship(`${projectId}-previous`);
  }

  return { projectId, releaseId: await ship(`${projectId}-head`) };
};

describe("release commits api", () => {
  it.each([
    { status: "no_previous", previous: false, ref: "abc123" },
    { status: "no_ref", previous: true },
    { status: "no_repository", previous: true, ref: "abc123" },
  ])("should answer $status for the commits of a release", async ({ status, ...shipped }) => {
    const { projectId, releaseId } = await shipReleases(shipped);
    const response = await owner.request({
      url: `/api/v1/releases/${releaseId}/commits`,
      query: { projectId },
    });
    expect(response.json()).toMatchObject({ status, repositories: [] });
  });

  it("should refuse a project the release does not ship", async () => {
    const { releaseId } = await shipReleases({ previous: false, ref: "abc123" });
    const response = await owner.request({
      url: `/api/v1/releases/${releaseId}/commits`,
      query: { projectId: owner.projectId },
    });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({ code: "RELEASE_PROJECT_NOT_FOUND" });
  });

  it("should refuse a project of another organization", async () => {
    const { releaseId } = await shipReleases({ previous: false, ref: "abc123" });
    const response = await owner.request({
      url: `/api/v1/releases/${releaseId}/commits`,
      query: { projectId: outsider.projectId },
    });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ code: "PROJECT_OUTSIDE_ORGANIZATION" });
  });
});
