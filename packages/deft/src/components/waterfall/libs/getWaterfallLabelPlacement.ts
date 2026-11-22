export interface GetWaterfallLabelPlacementParams {
  end: number;
  left: number;
  width: number;
}

export const getWaterfallLabelPlacement = ({
  end,
  left,
  width,
}: GetWaterfallLabelPlacementParams) => {
  const before = end > 85;
  const available = ((before ? left : 100 - end) * width) / 100;

  if (available < 64) {
    return null;
  }

  return before ? "before" : "after";
};
