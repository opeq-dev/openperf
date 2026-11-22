import { describe, expect, it } from "vite-plus/test";

import { parseStackTrace } from "../../parse-stack-trace";
import { describeFrames, readFixture } from "../../testing";

const readFrame = (lines: string[]) => parseStackTrace(lines.join("\n"), "go").frames[0];

describe("go stack traces", () => {
  it("should start at the application frame that recorded the error", async () => {
    expect(describeFrames(parseStackTrace(await readFixture("go/place"), "go").frames)).toEqual([
      "github.com/acme/shop/orders.(*Service).Place /src/orders/orders.go:17 app",
      "main.main /src/main.go:33 app",
    ]);
  });

  it("should drop the panic and the recorder above the frame that panicked", async () => {
    expect(describeFrames(parseStackTrace(await readFixture("go/crash"), "go").frames)[0]).toBe(
      "github.com/acme/shop/orders.(*Service).Crash /src/orders/orders.go:37 app",
    );
  });

  it.each(["go/sorted", "go/sorted-trimpath"])(
    "should mark the standard library frames of %s as library code",
    async (fixture) => {
      const frames = parseStackTrace(await readFixture(fixture), "go").frames;

      expect(frames.map((frame) => `${frame.callee} ${frame.inApp ? "app" : "library"}`)).toEqual([
        "github.com/acme/shop/orders.(*Service).Sorted.func1 app",
        "sort.insertionSort_func library",
        "sort.pdqsort_func library",
        "sort.Slice library",
        "github.com/acme/shop/orders.(*Service).Sorted app",
        "main.main app",
      ]);
    },
  );

  it("should sign a frame alike with and without trimmed paths", async () => {
    const [full, trimmed] = await Promise.all(
      ["go/place", "go/place-trimpath"].map(async (fixture) => {
        return parseStackTrace(await readFixture(fixture), "go").frames.map(
          (frame) => frame.signature,
        );
      }),
    );

    expect(full).toEqual(["github.com/acme/shop/orders.(*Service).Place", "main.main"]);
    expect(trimmed).toEqual(full);
  });

  it.each([
    "/go/pkg/mod/github.com/gin-gonic/gin@v1.9.1/context.go",
    "github.com/gin-gonic/gin@v1.9.1/context.go",
    "/src/vendor/github.com/gin-gonic/gin/context.go",
  ])("should mark a dependency in %s as library code", (file) => {
    expect(
      readFrame(["github.com/gin-gonic/gin.(*Context).Next(0xc0)", `\t${file}:174 +0x2b`]),
    ).toMatchObject({ callee: "github.com/gin-gonic/gin.(*Context).Next", inApp: false });
  });

  it("should read a package whose last path element holds a dot", () => {
    expect(
      readFrame(["gopkg.in/yaml%2ev3.Unmarshal(...)", "\t/src/config.go:9 +0x1"])?.callee,
    ).toBe("gopkg.in/yaml.v3.Unmarshal");
  });

  it("should read the function that started the goroutine", () => {
    expect(
      readFrame(["created by main.start in goroutine 5", "\t/src/main.go:30 +0x5c"]),
    ).toMatchObject({ callee: "main.start", line: 30, inApp: true });
  });

  it("should keep a frame without a function line above it", () => {
    expect(readFrame(["goroutine 1 [running]:", "\t/app/orders.go:42"])).toMatchObject({
      callee: null,
      file: "/app/orders.go",
      inApp: true,
      signature: "/app/orders.go",
    });
  });

  it("should skip a frame whose location was cut by the recorder", () => {
    expect(
      parseStackTrace("main.load(...)\n\t/src/main.go:12 +0x1d\nmain.main()\n\t/src/ma", "go")
        .frames,
    ).toHaveLength(1);
  });
});
