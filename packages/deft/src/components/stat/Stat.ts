import { StatDelta } from "./StatDelta";
import { StatGroup } from "./StatGroup";
import { StatLabel } from "./StatLabel";
import { StatNote } from "./StatNote";
import { StatRoot } from "./StatRoot";
import { StatValue } from "./StatValue";

export const Stat = {
  Delta: StatDelta,
  Group: StatGroup,
  Label: StatLabel,
  Note: StatNote,
  Root: StatRoot,
  Value: StatValue,
} as const;
