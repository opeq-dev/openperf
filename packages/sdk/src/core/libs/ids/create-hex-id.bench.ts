import { expect, test } from "vite-plus/test";

import { createHexId } from "./create-hex-id";

const IDS = 1000;

test("should create 1,000 hex ids", async ({ bench }) => {
  let length = 0;

  await bench.compare(
    bench("span id of 8 bytes", () => {
      length += Array.from({ length: IDS }, () => createHexId(8)).join("").length;
    }),
    bench("trace id of 16 bytes", () => {
      length += Array.from({ length: IDS }, () => createHexId(16)).join("").length;
    }),
  );

  expect(length % (IDS * 16)).toBe(0);
  expect(length).toBeGreaterThan(0);
});
