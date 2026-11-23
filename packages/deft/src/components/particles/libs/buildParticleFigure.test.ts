import { describe, expect, it } from "vite-plus/test";

import { buildParticleFigure } from "./buildParticleFigure";

describe("buildParticleFigure", () => {
  it("should keep every dot that sits deeper than the two edge columns of its row", () => {
    const figure = buildParticleFigure({ cells: 8, isInside: () => true });

    expect(
      figure.dots.filter(({ column }) => column >= 2 && column <= 5).map(({ scale }) => scale),
    ).toEqual(Array.from({ length: 32 }, () => 1));
  });

  it("should shrink the dots it keeps on the edge of a row", () => {
    const figure = buildParticleFigure({ cells: 8, isInside: () => true });

    expect(
      figure.dots
        .filter(({ column }) => column < 2 || column > 5)
        .every(({ scale }) => scale >= 0.7 && scale < 1),
    ).toBe(true);
  });

  it("should report the edges of each row that has dots", () => {
    const figure = buildParticleFigure({
      cells: 6,
      isInside: (column, row) => row === 2 && column >= 1 && column <= 3,
    });

    expect(figure.rows).toEqual([{ left: 1, right: 3, row: 2 }]);
  });

  it("should shift a figure that sits off centre back to the middle of the grid", () => {
    const figure = buildParticleFigure({
      cells: 10,
      isInside: (column, row) => column <= 3 && row >= 6,
    });

    expect([figure.shiftX, figure.shiftY]).toEqual([3, -3]);
  });

  it("should build the same dots on every call", () => {
    expect(buildParticleFigure({ cells: 8, isInside: (column, row) => column + row < 9 })).toEqual(
      buildParticleFigure({ cells: 8, isInside: (column, row) => column + row < 9 }),
    );
  });
});
