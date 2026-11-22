import { WaterfallDetails } from "./WaterfallDetails";
import { WaterfallRoot } from "./WaterfallRoot";
import { WaterfallRow } from "./WaterfallRow";
import { WaterfallRuler } from "./WaterfallRuler";
import { WaterfallSummary } from "./WaterfallSummary";

export const Waterfall = {
  Details: WaterfallDetails,
  Root: WaterfallRoot,
  Row: WaterfallRow,
  Ruler: WaterfallRuler,
  Summary: WaterfallSummary,
} as const;
