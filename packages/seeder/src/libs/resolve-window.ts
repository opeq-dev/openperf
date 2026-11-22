import { DAY_MS } from "./constants";

export interface SeedWindow {
  from: Date;
  to: Date;
}

interface ResolveWindowParams {
  days: number;
}

export const resolveWindow = (params: ResolveWindowParams): SeedWindow => {
  const to = new Date();
  to.setMinutes(0, 0, 0);
  return { from: new Date(to.getTime() - params.days * DAY_MS), to };
};
