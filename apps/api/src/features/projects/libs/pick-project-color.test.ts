import { describe, expect, it } from "vite-plus/test";

import { pickProjectColor } from "./pick-project-color";

describe("pickProjectColor", () => {
  it("should start with red when the organization has no projects", () => {
    expect(pickProjectColor([])).toBe("red");
  });

  it("should pick the first color no project uses yet", () => {
    expect(pickProjectColor(["red", "orange", "green"])).toBe("amber");
  });

  it("should pick the least used color once every color is taken", () => {
    expect(
      pickProjectColor([
        "red",
        "red",
        "orange",
        "amber",
        "green",
        "teal",
        "blue",
        "violet",
        "pink",
      ]),
    ).toBe("orange");
  });
});
