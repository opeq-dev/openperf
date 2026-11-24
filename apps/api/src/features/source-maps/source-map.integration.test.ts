import { afterAll, describe, expect, it, onTestFinished, vi } from "bun:test";

import { sourceMap } from "@openperf/server/postgres";
import { createObjectStorage } from "@openperf/server/storage";
import { createTestDatabase } from "@openperf/server/testing";
import type { S3Client } from "bun";
import { eq } from "drizzle-orm";

import { OBJECT_STORAGE } from "../../common/stores";
import {
  createTestApiToken,
  createTestApp,
  createTestTenant,
  TEST_API_DATABASE_URL,
  TEST_API_STORAGE,
} from "../../testing";
import { SourceMapService } from "./source-map.service";

const app = await createTestApp();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const storage = createObjectStorage(TEST_API_STORAGE);

afterAll(async () => {
  await app.close();
  await client.close();
});

const owner = await createTestTenant(app);
const outsider = await createTestTenant(app);

const sourceMapJson = JSON.stringify({
  version: 3,
  sources: ["app.ts"],
  names: [],
  mappings: "AAAA",
});

const buildUpload = async (files: Record<string, string>) => {
  const form = new FormData();
  Object.entries(files).forEach(([name, content]) =>
    form.append("files", new Blob([content]), name),
  );
  const request = new Request("http://localhost/", { method: "POST", body: form });
  const contentType = request.headers.get("content-type") ?? "";

  return { contentType, payload: Buffer.from(await request.arrayBuffer()) };
};

const sourceMapsUrl = (projectId: string, version = "1.0.0") =>
  `/api/v1/projects/${projectId}/releases/${version}/source-maps`;

const upload = async (
  files: Record<string, string>,
  tenant: Pick<typeof owner, "request"> = owner,
) => {
  const body = await buildUpload(files);

  return tenant.request({
    method: "POST",
    url: sourceMapsUrl(owner.projectId),
    headers: { "content-type": body.contentType },
    payload: body.payload,
  });
};

const readStorageKey = async (id: string) =>
  (await database.select().from(sourceMap).where(eq(sourceMap.id, id)))[0]?.storageKey;

describe("source maps api", () => {
  it("should store an uploaded source map", async () => {
    const uploaded = await upload({ "assets/app.js.map": sourceMapJson });
    const [summary] = uploaded.json<{ file: string; id: string }[]>();
    const storageKey = await readStorageKey(summary?.id ?? "");
    expect(uploaded.statusCode).toBe(201);
    expect(summary?.file).toBe("~/assets/app.js");
    expect(await storage?.exists(storageKey ?? "")).toBe(true);
  });

  it("should answer the uploaded source maps ordered by file", async () => {
    const uploaded = await upload({ "b.js.map": sourceMapJson, "a.js.map": sourceMapJson });
    expect(uploaded.json<{ file: string }[]>().map((summary) => summary.file)).toEqual([
      "~/a.js",
      "~/b.js",
    ]);
  });

  it.each([
    { files: { "app.js": "console.log(1)" }, code: "SOURCE_MAP_INVALID_EXTENSION" },
    { files: { "broken.js.map": "not a map" }, code: "SOURCE_MAP_INVALID" },
  ])("should reject an upload that is not a source map with $code", async ({ files, code }) => {
    const response = await upload(files);
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code });
  });

  it("should keep another organization from uploading to the project", async () => {
    const uploaded = await upload({ "evil.js.map": sourceMapJson }, outsider);
    expect(uploaded.statusCode).toBe(403);
  });

  it("should accept an upload with a write api token", async () => {
    const written = await upload(
      { "ci.js.map": sourceMapJson },
      await createTestApiToken({ app, tenant: owner, scope: "write" }),
    );
    expect(written.statusCode).toBe(201);
  });

  it.each([
    {
      files: { "valid.js.map": sourceMapJson, "broken.js.map": "not a map" },
      code: "SOURCE_MAP_INVALID",
    },
    {
      files: { "same.js.map": sourceMapJson, "./same.js.map": sourceMapJson },
      code: "SOURCE_MAP_DUPLICATE_UPLOAD",
    },
  ])(
    "should delete the maps already written when an upload fails with $code",
    async ({ files, code }) => {
      const write = vi.spyOn(app.get<S3Client>(OBJECT_STORAGE), "write");
      onTestFinished(() => write.mockRestore());
      const response = await upload(files);
      const keys = write.mock.calls.map(([key]) => key);
      expect(response.json()).toMatchObject({ code });
      expect(keys).toHaveLength(1);
      expect(await storage?.exists(keys[0] ?? "")).toBe(false);
    },
  );

  it("should require at least one source map", async () => {
    const response = await upload({});
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "SOURCE_MAP_FILES_REQUIRED" });
  });

  it("should rethrow unexpected errors while parsing an uploaded source map", async () => {
    const content = Buffer.from(sourceMapJson);
    vi.spyOn(content, "toString").mockImplementationOnce(() => {
      throw new Error("decode failed");
    });

    await expect(
      app.get(SourceMapService).upload({
        projectId: owner.projectId,
        version: "1.0.0",
        urlPrefix: "~/",
        files: [{ filename: "app.js.map", content }],
      }),
    ).rejects.toThrow("decode failed");
  });
});
