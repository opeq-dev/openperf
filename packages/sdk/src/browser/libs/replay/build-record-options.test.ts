import { describe, expect, it } from "vite-plus/test";

import { buildRecordOptions } from "./build-record-options";

describe("buildRecordOptions", () => {
  it("should hide all text, inputs and media when nothing is configured", () => {
    expect(buildRecordOptions({})).toMatchObject({
      blockSelector: "[data-openperf-block],img,picture,svg,video,audio,canvas,object,embed",
      maskAllInputs: true,
      maskTextSelector: "*",
    });
  });

  it("should hide only marked and listed elements when the defaults are turned off", () => {
    expect(
      buildRecordOptions({
        block: [".chart"],
        blockAllMedia: false,
        ignore: ["#search", ".otp"],
        mask: [".price"],
        maskAllInputs: false,
        maskAllText: false,
      }),
    ).toMatchObject({
      blockSelector: "[data-openperf-block],.chart",
      ignoreSelector: "#search,.otp",
      maskAllInputs: false,
      maskTextSelector: "[data-openperf-mask],.price",
    });
  });
});
