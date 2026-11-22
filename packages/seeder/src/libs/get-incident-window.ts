import type { SeedWindow } from "./resolve-window";

export interface IncidentWindow {
  end: Date;
  start: Date;
}

export const getIncidentWindow = (window: SeedWindow): IncidentWindow => {
  const yesterday = new Date(window.to);
  yesterday.setDate(yesterday.getDate() - 1);
  const start = new Date(yesterday);
  start.setHours(14, 0, 0, 0);
  const end = new Date(yesterday);
  end.setHours(16, 0, 0, 0);
  return { start, end };
};
