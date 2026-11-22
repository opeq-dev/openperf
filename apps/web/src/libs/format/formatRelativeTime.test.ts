import { setupI18n } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { describe, expect, it } from "vite-plus/test";

import { DAY, HOUR, MINUTE, SECOND } from "./constants";
import { formatRelativeTime } from "./formatRelativeTime";

const en = setupI18n({ locale: "en", messages: { en: {} } });
const ru = setupI18n({ locale: "ru", messages: { ru: { [msg`just now`.id]: "только что" } } });

describe("formatRelativeTime", () => {
  it.each([
    { elapsed: 59 * SECOND, expected: "just now" },
    { elapsed: -59 * SECOND, expected: "just now" },
    { elapsed: MINUTE, expected: "1 min. ago" },
    { elapsed: 59 * MINUTE + 59 * SECOND, expected: "59 min. ago" },
    { elapsed: HOUR, expected: "1 hr. ago" },
    { elapsed: 23 * HOUR + 59 * MINUTE, expected: "23 hr. ago" },
    { elapsed: DAY, expected: "1 day ago" },
    { elapsed: 29.6 * DAY, expected: "29 days ago" },
    { elapsed: 31 * DAY, expected: "1 mo. ago" },
    { elapsed: 364 * DAY, expected: "11 mo. ago" },
    { elapsed: 366 * DAY, expected: "1 yr. ago" },
    { elapsed: -(59 * MINUTE + 59 * SECOND), expected: "in 59 min." },
    { elapsed: -(23 * HOUR + 59 * MINUTE), expected: "in 23 hr." },
  ])("should floor $elapsed ms into $expected", ({ elapsed, expected }) => {
    expect(formatRelativeTime({ elapsed, display: "relative", i18n: en })).toBe(expected);
  });

  it.each([
    { elapsed: 30 * SECOND, expected: "just now" },
    { elapsed: HOUR, expected: "1 hour ago" },
    { elapsed: -3 * MINUTE, expected: "in 3 minutes" },
  ])("should spell out $elapsed ms as $expected in the long display", ({ elapsed, expected }) => {
    expect(formatRelativeTime({ elapsed, display: "relative-long", i18n: en })).toBe(expected);
  });

  it.each([
    { elapsed: 0, expected: "только что" },
    { elapsed: -2 * HOUR, expected: "через 2 ч" },
  ])("should use the active locale for $expected", ({ elapsed, expected }) => {
    expect(formatRelativeTime({ elapsed, display: "relative", i18n: ru })).toBe(expected);
  });
});
