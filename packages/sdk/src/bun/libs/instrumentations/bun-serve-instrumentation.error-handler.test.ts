import { afterAll, beforeAll, describe, expect, it, onTestFinished, spyOn } from "bun:test";

import { initServer } from "../../../server";
import { type OtlpReceiver, startOtlpReceiver } from "../../../server/libs/testing";
import type { BunServer, ServeOptions } from "../../types";
import { getBun } from "../runtime";
import { BunServeInstrumentation } from "./bun-serve-instrumentation";

let receiver: OtlpReceiver;

const catchThrown = (onError: ServeOptions["error"]): ServeOptions["error"] => {
  return async function (this: BunServer, error: Error) {
    try {
      return await onError?.call(this, error);
    } catch (thrown) {
      return new Response(thrown instanceof Error ? thrown.message : "", { status: 500 });
    }
  };
};

describe("BunServeInstrumentation with a failing error handler", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
    const bun = getBun();
    const nativeServe = bun.serve;
    spyOn(bun, "serve").mockImplementation((options) => {
      return nativeServe.call(
        bun,
        Object.create(options, {
          error: { enumerable: true, value: catchThrown(options.error) },
        }),
      );
    });

    initServer({
      env: {},
      instrumentations: () => [new BunServeInstrumentation()],
      options: { dsn: receiver.dsn },
    });
  });

  afterAll(() => {
    receiver.close();
  });

  it.each([
    {
      when: "throws",
      error: () => {
        throw new Error("error handler broke");
      },
      path: "/refunds",
      message: "error handler broke",
    },
    {
      when: "rejects",
      error: () => Promise.reject(new Error("error handler rejected")),
      path: "/credits",
      message: "error handler rejected",
    },
  ])(
    "should fail the span and rethrow the error when the error handler $when",
    async ({ error, message, path }) => {
      const server = getBun().serve({
        error,
        port: 0,
        routes: {
          [path]: () => {
            throw new Error("route failed");
          },
        },
      });
      onTestFinished(() => server.stop(true));

      const response = await fetch(new URL(path, server.url));

      const { spanErrors, spans } = await receiver.readExport();
      const span = spans.find((item) => item.urlPath === path);

      expect(await response.text()).toBe(message);
      expect(span).toMatchObject({ status: "error" });
      expect(spanErrors.filter((item) => item.spanId === span?.spanId)).toContainEqual(
        expect.objectContaining({ handled: false, message }),
      );
    },
  );
});
