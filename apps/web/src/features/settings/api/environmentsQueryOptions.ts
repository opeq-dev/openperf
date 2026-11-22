import { environmentListOptions } from "@/libs/api";
import { resolveTimeWindow } from "@/libs/time-window";

export const environmentsQueryOptions = () => {
  const window = resolveTimeWindow({ search: {}, defaultRange: "30d" });
  return environmentListOptions({ query: { from: window.from, to: window.to } });
};
