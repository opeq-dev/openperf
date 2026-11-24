import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  type Mock,
  vi,
} from "bun:test";
import { mkdir, mkdtemp, rm, truncate, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { SDK_VERSION } from "../../../core";
import { listenLocally } from "../../../server/libs/testing";
import { USAGE } from "./constants";
import { runCli } from "./run-cli";

interface ReceivedRequest {
  authorization: string | undefined;
  body: Buffer;
  contentType: string;
  method: string;
  url: string;
}

let root: string;
let server: Server;
let url: string;
let printError: Mock<typeof console.error>;
let printLog: Mock<typeof console.log>;
let received: ReceivedRequest[] = [];
let reply: { body: unknown; headers?: Record<string, string>; status: number } = {
  status: 200,
  body: {},
};

const run = (args: string[], env: Record<string, string> = {}) => {
  return runCli({
    args,
    env: {
      OPENPERF_URL: url,
      OPENPERF_AUTH_TOKEN: "opt_test",
      OPENPERF_PROJECT: "01PROJECT",
      OPENPERF_RELEASE: "1.2.3",
      ...env,
    },
  });
};

const readUploadedFiles = async (request: ReceivedRequest) => {
  const form = await new Request("http://localhost/", {
    method: "POST",
    headers: { "content-type": request.contentType },
    body: new Uint8Array(request.body),
  }).formData();

  return Promise.all(
    form
      .getAll("files")
      .filter((value): value is File => value instanceof File)
      .map(async (file) => [file.name, await file.text()]),
  );
};

describe("runCli", () => {
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), "openperf-cli-"));
    await mkdir(join(root, "dist", "assets"), { recursive: true });
    await mkdir(join(root, "empty"));
    await writeFile(join(root, "dist", "index.js.map"), '{"version":3}');
    await writeFile(join(root, "dist", "assets", "app.js.map"), '{"version":3,"file":"app"}');
    await writeFile(join(root, "dist", "assets", "app.js"), "console.log(1)");
    await mkdir(join(root, "large"));
    await writeFile(join(root, "large", "small.js.map"), '{"version":3}');
    await writeFile(join(root, "large", "vendor.js.map"), "");
    await truncate(join(root, "large", "vendor.js.map"), 60 * 1024 * 1024);

    server = createServer((request, response) => {
      const chunks: Buffer[] = [];
      request.on("data", (chunk: Buffer) => chunks.push(chunk));
      request.on("end", () => {
        received.push({
          authorization: request.headers.authorization,
          body: Buffer.concat(chunks),
          contentType: request.headers["content-type"] ?? "",
          method: request.method ?? "",
          url: request.url ?? "",
        });
        response
          .writeHead(reply.status, { "content-type": "application/json", ...reply.headers })
          .end(typeof reply.body === "string" ? reply.body : JSON.stringify(reply.body));
      });
    });
    url = (await listenLocally(server)).href;
  });

  beforeEach(() => {
    printLog = vi.spyOn(console, "log").mockImplementation(() => undefined);
    printError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    received = [];
    reply = { status: 200, body: {} };
  });

  afterAll(async () => {
    server.close();
    await rm(root, { force: true, recursive: true });
  });

  it("should create the release for the project with the settings from the environment", async () => {
    expect(await run(["releases", "create", "--ref", "abc123"])).toBe(0);
    expect(received).toMatchObject([
      {
        authorization: "Bearer opt_test",
        method: "PUT",
        url: "/api/v1/releases/by-version/1.2.3/projects/01PROJECT",
      },
    ]);
    expect(JSON.parse(received[0]?.body.toString() ?? "")).toEqual({ ref: "abc123" });
  });

  it("should prefer the flags over the environment", async () => {
    expect(
      await run(
        [
          "releases",
          "create",
          "--url",
          url,
          "--token",
          "opt_flag",
          "--project",
          "02FLAG",
          "--release",
          "2.0.0",
        ],
        { OPENPERF_URL: "http://127.0.0.1:1" },
      ),
    ).toBe(0);
    expect(received).toMatchObject([
      {
        authorization: "Bearer opt_flag",
        url: "/api/v1/releases/by-version/2.0.0/projects/02FLAG",
      },
    ]);
  });

  it("should upload every source map under the directory with paths relative to it", async () => {
    reply = { status: 201, body: [] };

    expect(
      await run(["sourcemaps", "upload", join(root, "dist"), "--url-prefix", "~/static/"], {
        OPENPERF_RELEASE: "1.2.3+build.7",
      }),
    ).toBe(0);
    expect(received.map((request) => [request.method, request.url])).toEqual([
      [
        "POST",
        "/api/v1/projects/01PROJECT/releases/1.2.3%2Bbuild.7/source-maps?urlPrefix=%7E%2Fstatic%2F",
      ],
    ]);
    expect(await Promise.all(received.map((request) => readUploadedFiles(request)))).toEqual([
      [
        ["assets/app.js.map", '{"version":3,"file":"app"}'],
        ["index.js.map", '{"version":3}'],
      ],
    ]);
  });

  it("should skip a source map over the per-file limit, upload the rest and fail", async () => {
    reply = { status: 201, body: [] };

    expect(await run(["sourcemaps", "upload", join(root, "large")])).toBe(1);
    expect(await Promise.all(received.map((request) => readUploadedFiles(request)))).toEqual([
      [["small.js.map", '{"version":3}']],
    ]);
    expect(printError).toHaveBeenCalledWith(
      "Skipped vendor.js.map: 60.0 MB is over the 50 MB limit per file",
    );
  });

  it.each([
    {
      what: "the API error code and request id",
      reply: {
        status: 403,
        body: {
          code: "API_TOKEN_NOT_ALLOWED",
          details: null,
          message: "Read only",
          requestId: "req-1",
        },
      },
      printed: "Error: Read only (API_TOKEN_NOT_ALLOWED, request req-1)",
    },
    {
      what: "the API error code",
      reply: { status: 404, body: { code: "PROJECT_NOT_FOUND", message: "No project" } },
      printed: "Error: No project (PROJECT_NOT_FOUND)",
    },
    {
      what: "the HTTP status",
      reply: { status: 502, body: { error: "Bad gateway" } },
      printed: "Error: OpenPerf API responded with HTTP 502 (UNEXPECTED_RESPONSE)",
    },
    {
      what: "the HTTP status of a page that is not JSON",
      reply: { status: 504, body: "<html>Gateway Timeout</html>" },
      printed: "Error: OpenPerf API responded with HTTP 504 (UNEXPECTED_RESPONSE)",
    },
  ])("should report $what and fail when the API rejects the request", async (scenario) => {
    reply = scenario.reply;

    expect(await run(["releases", "create"])).toBe(1);
    expect(printError).toHaveBeenCalledWith(scenario.printed);
  });

  it("should fail without calling the API when the release has a slash", async () => {
    expect(
      await run(["sourcemaps", "upload", join(root, "dist")], { OPENPERF_RELEASE: "1.2.3/7" }),
    ).toBe(1);
    expect(printError).toHaveBeenCalledWith(
      'Error: Invalid release "1.2.3/7": use up to 200 characters without spaces or slashes',
    );
    expect(received).toEqual([]);
  });

  it("should fail on a redirect instead of sending the upload again to the new address", async () => {
    reply = { status: 308, body: {}, headers: { location: `${url}moved/` } };

    expect(await run(["sourcemaps", "upload", join(root, "dist")])).toBe(1);
    expect(received).toHaveLength(1);
    expect(printError).toHaveBeenCalledWith(expect.stringMatching(/redirect/iu));
  });

  it("should name the API URL and fail when the API is unreachable", async () => {
    expect(await run(["releases", "create"], { OPENPERF_URL: "http://127.0.0.1:1" })).toBe(1);
    expect(printError).toHaveBeenCalledWith(
      expect.stringMatching(
        /^Error: Could not reach the OpenPerf API at http:\/\/127\.0\.0\.1:1: /u,
      ),
    );
  });

  it("should name the missing setting and fail without calling the API when the token is not set", async () => {
    expect(await run(["releases", "create"], { OPENPERF_AUTH_TOKEN: "" })).toBe(1);
    expect(printError).toHaveBeenCalledWith("Error: Missing --token or OPENPERF_AUTH_TOKEN");
    expect(received).toEqual([]);
  });

  it("should fail without calling the API when the directory has no source maps", async () => {
    expect(await run(["sourcemaps", "upload", join(root, "empty")])).toBe(1);
    expect(printError).toHaveBeenCalledWith(`Error: No .map files found in ${join(root, "empty")}`);
    expect(received).toEqual([]);
  });

  it("should print the usage and fail when the command is unknown", async () => {
    expect(await run(["releases", "delete"])).toBe(1);
    expect(printError).toHaveBeenCalledWith(expect.stringContaining("Usage:"));
    expect(received).toEqual([]);
  });

  it.each([
    { shown: "the version", flag: "--version", printed: SDK_VERSION },
    { shown: "the usage", flag: "-h", printed: USAGE },
  ])(
    "should print $shown and succeed without calling the API when $flag is passed",
    async ({ flag, printed }) => {
      expect(await run(["releases", "create", flag])).toBe(0);
      expect(printLog.mock.calls).toEqual([[printed]]);
      expect(received).toEqual([]);
    },
  );
});
