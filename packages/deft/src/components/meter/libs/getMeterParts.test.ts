import { describe, expect, it } from "vite-plus/test";

import { getMeterParts } from "./getMeterParts";

describe("getMeterParts", () => {
  it("should aggregate eight equal parts into six parts and other with the full total", () => {
    const parts = Array.from({ length: 8 }, (_, index) => ({
      id: `part-${index}`,
      label: `Part ${index}`,
      value: 10,
    }));

    const result = getMeterParts({ otherLabel: "Other", parts });

    expect(result.total).toBe(80);
    expect(result.displayedParts.map((part) => part.value)).toEqual([10, 10, 10, 10, 10, 10, 20]);
    expect(result.displayedParts.at(-1)?.label).toBe("Other");
  });

  it("should keep the parts in the order they were given", () => {
    const result = getMeterParts({
      otherLabel: "Other",
      parts: [
        { id: "a", label: "A", value: 10 },
        { id: "b", label: "B", value: 30 },
        { id: "c", label: "C", value: 20 },
      ],
    });

    expect(result.displayedParts.map((part) => part.label)).toEqual(["A", "B", "C"]);
  });
});
