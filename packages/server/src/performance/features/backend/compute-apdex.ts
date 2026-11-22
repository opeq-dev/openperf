interface ComputeApdexParams {
  satisfied: number;
  tolerating: number;
  total: number;
}

export const computeApdex = ({
  total,
  satisfied,
  tolerating,
}: ComputeApdexParams): null | number => (total > 0 ? (satisfied + tolerating / 2) / total : null);
