import { describe, expect, it } from "vite-plus/test";

import { ThrottledLog } from "./throttled-log";

const setup = () => {
  const reports: number[] = [];
  let clock = 0;
  const log = new ThrottledLog({ intervalMs: 60_000, now: () => clock });
  const report = () => log.report((suppressed) => reports.push(suppressed));
  return { reports, report, tick: (ms: number) => (clock += ms) };
};

describe("ThrottledLog", () => {
  it("should write again with the suppressed count when the interval has passed", () => {
    const { reports, report, tick } = setup();
    report();
    tick(1000);
    report();
    report();
    tick(60_000);
    report();
    expect(reports).toEqual([0, 2]);
  });

  it("should report no suppressed writes when the interval passed quietly", () => {
    const { reports, report, tick } = setup();
    report();
    tick(60_000);
    report();
    expect(reports).toEqual([0, 0]);
  });
});
