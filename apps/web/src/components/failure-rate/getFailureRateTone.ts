export const getFailureRateTone = (rate: number) => {
  if (rate >= 0.05) {
    return "danger";
  }

  return rate >= 0.01 ? "warning" : "muted";
};
