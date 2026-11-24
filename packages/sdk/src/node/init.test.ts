import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { execFile } from "node:child_process";
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { dependencies } from "../../package.json";
import type { Env } from "../core";
import { type OtlpReceiver, runProcess, startOtlpReceiver } from "../server/libs/testing";
import { findNode } from "./libs/testing";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const outdir = `${packageRoot}node_modules/.cache/openperf-node-${process.pid}`;
const appFixture = fileURLToPath(new URL("libs/testing/fixtures/app.mjs", import.meta.url));
const instrumentFixture = fileURLToPath(
  new URL("libs/testing/fixtures/instrument.ts", import.meta.url),
);
const rejectFixture = fileURLToPath(
  new URL("../server/libs/testing/fixtures/reject.mjs", import.meta.url),
);

let receiver: OtlpReceiver;

const runNode = (args: string[], env: Env = {}) => {
  return runProcess({
    args: [`--import=${outdir}/instrument.js`, ...args],
    command: findNode(),
    env: { OPENPERF_DSN: receiver.dsn, ...env },
  });
};

describe.concurrent("init", () => {
  beforeAll(async () => {
    [receiver] = await Promise.all([
      startOtlpReceiver(),
      ...[[], ["--format=cjs", "--entry-naming=[name].cjs"]].map((format) => {
        return promisify(execFile)(process.execPath, [
          "build",
          instrumentFixture,
          "--target=node",
          `--outdir=${outdir}`,
          ...format,
          ...Object.keys(dependencies).map((name) => `--external=${name}*`),
        ]);
      }),
    ]);
  }, 60_000);

  afterAll(async () => {
    receiver.close();
    await rm(outdir, { force: true, recursive: true });
  });

  it("should wrap only instrumented modules of an ESM app and trace its express routes", async () => {
    const { code, stdout } = await runNode([appFixture]);

    const { spans } = await receiver.readExport();

    expect(code).toBe(0);
    expect(stdout).toContain("/node_modules/express/");
    expect(stdout).not.toContain("greet.mjs");
    expect(
      spans.find((span) => span.kind === "server" && span.urlPath === "/users/1"),
    ).toMatchObject({
      httpRoute: "/users/:id",
      name: "GET /users/:id",
    });
  });

  it("should record an unhandled rejection and leave the process to the app when it has its own handler", async () => {
    const { code, stdout } = await runNode([rejectFixture, "queue failed", "own-handler"]);

    const { logErrors } = await receiver.readExport();

    expect(code).toBe(0);
    expect(stdout).toContain("alive");
    expect(logErrors.filter((error) => error.message === "queue failed")).toMatchObject([
      { handled: false },
    ]);
  });

  it("should record an unhandled rejection once and exit with code 1 when the app has no handler", async () => {
    const { code } = await runNode([rejectFixture, "mailer failed", "keep-alive"]);

    const { logErrors } = await receiver.readExport();

    expect(code).toBe(1);
    expect(logErrors.filter((error) => error.message === "mailer failed")).toHaveLength(1);
  });

  it("should leave unhandled rejections to Node when NODE_OPTIONS sets a mode other than throw", async () => {
    const { code, stdout } = await runNode([rejectFixture, "search failed"], {
      NODE_OPTIONS: "--unhandled-rejections warn",
    });

    const { logErrors } = await receiver.readExport();

    expect(code).toBe(0);
    expect(stdout).toContain("alive");
    expect(logErrors.filter((error) => error.message === "search failed")).toEqual([]);
  });

  it("should trace express routes of a CommonJS app when loaded with --require", async () => {
    const { code } = await runProcess({
      args: [
        `--require=${outdir}/instrument.cjs`,
        fileURLToPath(new URL("libs/testing/fixtures/app.cjs", import.meta.url)),
      ],
      command: findNode(),
      env: { OPENPERF_DSN: receiver.dsn },
    });

    const { spans } = await receiver.readExport();

    expect(code).toBe(0);
    expect(
      spans.find((span) => span.kind === "server" && span.urlPath === "/orders/7"),
    ).toMatchObject({ httpRoute: "/orders/:id", name: "GET /orders/:id" });
  });

  it("should leave unhandled rejections to the uncaught exception handler when a flag sets strict mode", async () => {
    const { code } = await runNode([
      "--unhandled-rejections=strict",
      rejectFixture,
      "billing failed",
      "keep-alive",
    ]);

    const { logErrors } = await receiver.readExport();

    expect(code).toBe(1);
    expect(logErrors.filter((error) => error.message === "billing failed")).toHaveLength(1);
  });
});
