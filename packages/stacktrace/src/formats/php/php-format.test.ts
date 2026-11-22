import { describe, expect, it } from "vite-plus/test";

import { parseStackTrace } from "../../parse-stack-trace";
import { describeFrames, readFixture } from "../../testing";

describe("php stack traces", () => {
  it("should read frames and mark framework namespaces as library code", async () => {
    const trace = parseStackTrace(await readFixture("php/simple-83"), "php");

    expect(trace.title).toBe("RuntimeException: order 42 not found");
    expect(describeFrames(trace.frames)).toEqual([
      "App.Shop.OrderService.load App/Shop/OrderService.php:4 app",
      "App.Shop.OrderService.{closure} App/Shop/OrderService.php:5 app",
      "array_map :null library",
      "Illuminate.Support.Collection.each Illuminate/Support/Collection.php:3 library",
      "App.Shop.OrderService.place App/Shop/OrderService.php:5 app",
      "{closure} index.php:6 app",
      "run index.php:4 app",
      "{main} index.php:6 app",
    ]);
  });

  it("should sign the frames of php 8.3 and 8.4 alike, whatever they call a closure", async () => {
    const [before, after] = await Promise.all(
      ["php/simple-83", "php/simple-84"].map(async (fixture) => {
        return parseStackTrace(await readFixture(fixture), "php").frames.map(
          (frame) => frame.signature,
        );
      }),
    );

    expect(before).toEqual([
      "App.Shop.OrderService.load",
      "App.Shop.OrderService.{closure}",
      "array_map",
      "Illuminate.Support.Collection.each",
      "App.Shop.OrderService.place",
      "{closure}",
      "run",
      "{main}",
    ]);
    expect(after).toEqual(before);
  });

  it("should build the path of a php 8.4 closure from its class", async () => {
    expect(parseStackTrace(await readFixture("php/simple-84"), "php").frames[1]).toMatchObject({
      callee: "App.Shop.OrderService.{closure:App.Shop.OrderService::place():5}",
      file: "App/Shop/OrderService.php",
    });
  });

  it.each(["php/chained-83", "php/chained-84"])("should read the cause of %s", async (fixture) => {
    const trace = parseStackTrace(await readFixture(fixture), "php");

    expect(trace.title).toBe("LogicException: checkout failed");
    expect(trace.frames[0]).toMatchObject({ file: "App/Shop/OrderService.php", line: 6 });
    expect(trace.causes.map((cause) => [cause.title, cause.frames.length])).toEqual([
      ["RuntimeException: order 42 not found", 9],
    ]);
  });

  it.each(["php/function-83", "php/function-84"])(
    "should read a function outside any class in %s",
    async (fixture) => {
      expect(describeFrames(parseStackTrace(await readFixture(fixture), "php").frames)[0]).toBe(
        "intdiv index.php:8 app",
      );
    },
  );

  it.each([
    "\tat App.Models.App.find(App.php:9)",
    "\tat App.Models.App.{closure:App.Models.App::find():9}(App.php:9)",
    "\tat App.Models.App.App.Models.{closure}(App.php:9)",
  ])("should keep a class named like its namespace whole in %s", (line) => {
    expect(parseStackTrace(line, "php").frames[0]?.file).toBe("App/Models/App.php");
  });
});
