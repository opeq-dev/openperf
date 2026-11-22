import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { formatNumber, formatPercent } from "@/libs/format";

import { getStatDelta } from "./getStatDelta";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

const delta = (
  params: Partial<Parameters<typeof getStatDelta>[0]> &
    Pick<Parameters<typeof getStatDelta>[0], "current" | "previous">,
) =>
  getStatDelta({
    i18n,
    format: (ratio) => formatPercent(ratio, i18n),
    lowerIsBetter: true,
    ...params,
  });

describe("getStatDelta", () => {
  it("should mark a growing failure rate as worse", () => {
    expect(delta({ current: 0.021, previous: 0.008 })).toEqual({ text: "+1.3%", worse: true });
  });

  it("should not mark more traffic as worse", () => {
    expect(
      delta({
        current: 200,
        previous: 100,
        format: (value) => formatNumber(value, i18n),
        lowerIsBetter: false,
      }),
    ).toEqual({ text: "+100", worse: false });
  });

  it("should return nothing without a previous value or a visible change", () => {
    expect(delta({ current: 0.01, previous: null })).toBeUndefined();
    expect(delta({ current: 0.0101, previous: 0.01 })).toBeUndefined();
  });
});
