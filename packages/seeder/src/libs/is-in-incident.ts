import type { IncidentWindow } from "./get-incident-window";

interface IsInIncidentParams {
  incident: IncidentWindow;
  moment: Date;
}

export const isInIncident = (params: IsInIncidentParams): boolean =>
  params.moment >= params.incident.start && params.moment < params.incident.end;
