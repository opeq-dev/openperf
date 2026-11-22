import fastifyMultipart from "@fastify/multipart";
import { HttpException } from "@nestjs/common";
import Fastify from "fastify";
import { describe, expect, it } from "vite-plus/test";

import { readUploadedFiles } from "./read-uploaded-files";

const createServer = async (fileSize: number, maxBytes: number) => {
  const server = Fastify();
  await server.register(fastifyMultipart, { limits: { fileSize } });

  server.post("/upload", async (request, reply) => {
    try {
      const files = await Array.fromAsync(readUploadedFiles(request, maxBytes));
      return files.map((file) => ({ filename: file.filename, text: file.content.toString() }));
    } catch (error) {
      return error instanceof HttpException
        ? reply
            .status(error.getStatus())
            .send({ message: error.message, response: error.getResponse() })
        : reply.status(500).send();
    }
  });

  return server;
};

const buildForm = (files: Record<string, string>) => {
  const form = new FormData();

  Object.entries(files).forEach(([filename, content]) =>
    form.append("files", new Blob([content]), filename),
  );

  return new Response(form);
};

interface SendParams {
  files: Record<string, string>;
  fileSize?: number;
  maxBytes?: number;
}

const send = async ({ fileSize = 1024, files, maxBytes = 1024 }: SendParams) => {
  const body = buildForm(files);
  const server = await createServer(fileSize, maxBytes);

  return server.inject({
    method: "POST",
    url: "/upload",
    headers: { "content-type": body.headers.get("content-type") ?? "" },
    payload: Buffer.from(await body.arrayBuffer()),
  });
};

describe("readUploadedFiles", () => {
  it("should read every uploaded file with its name", async () => {
    const response = await send({ files: { "app.js.map": "{}", "vendor.js.map": "[]" } });
    expect(response.json()).toEqual([
      { filename: "app.js.map", text: "{}" },
      { filename: "vendor.js.map", text: "[]" },
    ]);
  });

  it.each([
    { name: "a file is over the file limit", fileSize: 4, files: { "app.js.map": "0123456789" } },
    {
      name: "the files exceed the total limit",
      maxBytes: 15,
      files: { "app.js.map": "0123456789", "vendor.js.map": "0123456789" },
    },
  ])("should answer payload too large when $name", async (params) => {
    const response = await send(params);
    expect(response.statusCode).toBe(413);
    expect(response.json<unknown>()).toMatchObject({ response: { code: "UPLOAD_TOO_LARGE" } });
  });
});
