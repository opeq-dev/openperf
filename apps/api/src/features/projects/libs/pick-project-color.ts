import { type ProjectColor, projectColors } from "@openperf/server/postgres";
import { counting } from "radashi";

export const pickProjectColor = (used: ProjectColor[]) => {
  const counts = counting(used, (color) => color);

  return projectColors.reduce((best, color) =>
    (counts[color] ?? 0) < (counts[best] ?? 0) ? color : best,
  );
};
