interface ListReplayDaysParams {
  count: number;
  nowMs: number;
  skip: number;
}

export const listReplayDays = ({ count, nowMs, skip }: ListReplayDaysParams): string[] => {
  return Array.from({ length: count }, (_, index) => {
    return new Date(nowMs - (skip + index) * 86_400_000).toISOString().slice(0, 10);
  });
};
