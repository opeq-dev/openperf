import { intersects } from "radashi";

export const matchesEnvironments = (
  ruleEnvironments: readonly string[],
  environments: readonly string[],
) => ruleEnvironments.length === 0 || intersects(ruleEnvironments, environments);
